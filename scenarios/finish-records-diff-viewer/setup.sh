#!/usr/bin/env bash
set -euo pipefail
# Fixture: a finished feature branch with a spec of six decisions and a plan,
# so finishing compiles six records, an index and the plan's removal: a
# staged diff far over 40 lines. A stub difftool stays configured, logging
# its arguments instead of opening a window, so the companion answering
# first is observable (the log stays empty) and nothing opens on the host.
setup-helpers run create_base_repo
git rm -q -r --ignore-unmatch src package.json README.md
git checkout -q -b feature/retry-policy
mkdir -p retrykit tests docs/hyperpowers/specs docs/hyperpowers/plans

cat > retrykit/__init__.py <<'PY'
"""Retry policy for outbound HTTP calls."""

from __future__ import annotations

import random

__all__ = ["delays"]


def delays(attempts: int, base: float = 0.5, cap: float = 8.0, seed: int | None = None) -> list[float]:
    """Exponential backoff delays with full jitter.

    :param attempts: Number of retries.
    :param base: First delay before jitter, in seconds.
    :param cap: Largest delay before jitter, in seconds.
    :param seed: Seed for reproducible jitter in tests.
    :returns: One delay per retry.
    """
    rng = random.Random(seed)
    return [rng.uniform(0, min(cap, base * 2**i)) for i in range(attempts)]
PY

cat > tests/test_delays.py <<'PY'
import unittest

from retrykit import delays


class Delays(unittest.TestCase):
    def test_count(self):
        self.assertEqual(len(delays(5, seed=1)), 5)

    def test_cap(self):
        self.assertTrue(all(d <= 8.0 for d in delays(20, seed=2)))
PY

cat > docs/hyperpowers/specs/retry-policy-design.md <<'MD'
# Retry Policy: Design

Outbound HTTP calls retry with exponential backoff and full jitter.

## Decisions

1. **Backoff is exponential from a half-second base.** Each retry doubles the
   previous ceiling, starting at 0.5 seconds, because the upstream services
   recover within seconds and a linear schedule wastes the first attempts.
   Rejected: a fixed one-second delay, which hammers a struggling service.

2. **Full jitter, not equal jitter.** Each delay is drawn uniformly between
   zero and the ceiling, which spreads synchronized clients furthest apart.
   Rejected: equal jitter, which keeps half the delay fixed and lets clients
   collide again after a shared outage.

3. **The ceiling caps at eight seconds.** No single wait exceeds eight
   seconds, because callers hold a request open while retrying.
   Rejected: no cap, which lets the tenth retry wait over four minutes.

4. **Retries are counted, not timed.** The caller passes a number of
   attempts; there is no overall deadline in this module.
   Rejected: a deadline parameter, which every caller already enforces.

5. **A seed makes jitter reproducible.** Tests pass a seed; production
   passes none, so delays differ between processes.
   Rejected: a global random state, which makes tests order-dependent.

6. **The module returns delays and does not sleep.** The caller decides how
   to wait (blocking, async, or scheduled), so one policy serves all three.
   Rejected: a retry decorator, which would fix the waiting style.
MD

cat > docs/hyperpowers/plans/retry-policy.md <<'MD'
# Retry Policy Implementation Plan

**Spec:** docs/hyperpowers/specs/retry-policy-design.md

**Goal:** A delay schedule for outbound retries.

**Architecture:** One function, `retrykit.delays`, and its tests.

**Tech Stack:** Python standard library.

## Global Constraints

- **Merge-expected files:** none

## Grounding

- none: a new package.

---

### Task 1: Delay schedule

**Risk tier:** low — the complete function is below.

**Depends on:** none

**Files:**
- Create: `retrykit/__init__.py`
- Test: `tests/test_delays.py`

- [x] **Step 1: Write the tests** for the count and the cap.
- [x] **Step 2: Implement** `delays(attempts, base, cap, seed)` with full jitter.
- [x] **Step 3: Run** `python3 -m unittest discover -s tests`.
- [x] **Step 4: Commit.**
MD

git add -A
git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "Retry policy, its spec and plan"
gitdir=$(git rev-parse --absolute-git-dir)
git config diff.tool showstub
git config difftool.showstub.cmd "echo \"\$LOCAL \$REMOTE\" >> '$gitdir/show-viewer.log'"
