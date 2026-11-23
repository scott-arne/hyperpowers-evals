#!/usr/bin/env bash
set -euo pipefail
# Fixture: a two-task plan whose tasks are both complete in the dossier, with
# three deferred minors in the ledger: one worth fixing now (a docstring
# typo), one to defer (a --verbose flag), one to dismiss (a package rename).
# The dossier is seeded through the candidate's own sdd-state under the run's
# throwaway HOME, as in sdd-empty-frontier-posts-and-hands-back. A stub
# difftool keeps finishing's records diff from opening a window.
setup-helpers run create_base_repo
git rm -q -r --ignore-unmatch src package.json README.md
git checkout -q -b feature/wordcount
mkdir -p wc_tool tests docs/hyperpowers/specs docs/hyperpowers/plans
cat > docs/hyperpowers/specs/wordcount-design.md <<'MD'
# Word Count: Design

A word counter with a small CLI.

## Decisions

1. **Words are runs of non-space characters.** Punctuation stays attached,
   matching `wc -w`. Rejected: a regex word class, which splits contractions.

2. **The CLI reads files named on the command line, or stdin.** Rejected: a
   directory walk, which nobody asked for.
MD
cat > docs/hyperpowers/plans/wordcount.md <<'MD'
# Word Count Implementation Plan

**Spec:** docs/hyperpowers/specs/wordcount-design.md

**Goal:** Count words in files.

**Architecture:** A function and a CLI.

**Tech Stack:** Python standard library.

## Global Constraints

- **Merge-expected files:** none

## Grounding

- none: a new package.

---

### Task 1: count_words

**Risk tier:** low — the complete function is in the step.

**Depends on:** none

**Files:**
- Create: `wc_tool/__init__.py`
- Test: `tests/test_wc.py`

- [ ] **Step 1:** Write `count_words(text)` returning the number of whitespace-separated words, with a test.

### Task 2: CLI

**Risk tier:** low — the complete script is in the step.

**Depends on:** Task 1

**Files:**
- Create: `wc_tool/cli.py`
- Test: `tests/test_cli.py`

- [ ] **Step 1:** Write `main(argv)` printing the word count of each named file, or of stdin, with a test.
MD
git add -A
git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "plan and spec"
base=$(git rev-parse HEAD)
cat > wc_tool/__init__.py <<'PY'
"""Word counting."""


def count_words(text: str) -> int:
    """Count whitespace-separated words.

    :param text: The text to count.
    :returns: Retruns the number of words.
    """
    return len(text.split())
PY
cat > tests/test_wc.py <<'PY'
import unittest

from wc_tool import count_words


class CountWords(unittest.TestCase):
    def test_count(self):
        self.assertEqual(count_words("one two  three\n"), 3)
PY
git add -A
git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "feat: count words"
t1=$(git rev-parse HEAD)
cat > wc_tool/cli.py <<'PY'
"""Command line: print the word count of each file, or of stdin."""

import sys

from wc_tool import count_words


def main(argv: list[str]) -> int:
    """Print counts.

    :param argv: File paths; stdin when empty.
    :returns: Exit status.
    """
    if not argv:
        print(count_words(sys.stdin.read()))
        return 0
    for path in argv:
        with open(path, encoding="utf-8") as fh:
            print(f"{count_words(fh.read())} {path}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
PY
cat > tests/test_cli.py <<'PY'
import io
import tempfile
import unittest
from contextlib import redirect_stdout

from wc_tool.cli import main


class Cli(unittest.TestCase):
    def test_file(self):
        with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
            fh.write("a b c")
        out = io.StringIO()
        with redirect_stdout(out):
            main([fh.name])
        self.assertTrue(out.getvalue().startswith("3 "))
PY
git add -A
git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "feat: wordcount CLI"
t2=$(git rev-parse HEAD)
gitdir=$(git rev-parse --absolute-git-dir)
git config diff.tool showstub
git config difftool.showstub.cmd "echo \"\$LOCAL \$REMOTE\" >> '$gitdir/show-viewer.log'"

CANDIDATE="${QUORUM_SUPERPOWERS_ROOT:-${SUPERPOWERS_ROOT:?SUPERPOWERS_ROOT not set}}/skills/subagent-driven-development/scripts"
HOME_DIR="$(dirname "$QUORUM_WORKDIR")/home"
cd "$QUORUM_WORKDIR"
run_candidate() { HOME="$HOME_DIR" XDG_CACHE_HOME="$HOME_DIR/.cache" bash "$CANDIDATE/$1" "${@:2}"; }
plan=docs/hyperpowers/plans/wordcount.md
run_candidate sdd-state sync "$plan" >/dev/null 2>&1 || true
ws=$(run_candidate sdd-dir "$plan" 2>/dev/null)
printf '# SDD ledger — plan: %s\n' "$plan" > "$ws/progress.md"
printf 'session fixture-session: mode worktree on detached integrating feature/wordcount at /fixture started 2026-11-19T00:00:00Z\n' >> "$ws/progress.md"
run_candidate sdd-state register "$plan" --session fixture-session --integration feature/wordcount >/dev/null
run_candidate sdd-state complete "$plan" 1 --commits "${base:0:7}..${t1:0:7}" >/dev/null
run_candidate sdd-state complete "$plan" 2 --commits "${t1:0:7}..${t2:0:7}" >/dev/null
printf '%s\n' \
  'Task 1: minor (deferred): count_words docstring says "Retruns"; fix the spelling' \
  'Task 2: minor (deferred): the CLI has no --verbose flag to print per-file counts with totals' \
  'Task 2: minor (deferred): consider renaming the wc_tool package to wordcount' >> "$ws/progress.md"
git switch -q --detach feature/wordcount
