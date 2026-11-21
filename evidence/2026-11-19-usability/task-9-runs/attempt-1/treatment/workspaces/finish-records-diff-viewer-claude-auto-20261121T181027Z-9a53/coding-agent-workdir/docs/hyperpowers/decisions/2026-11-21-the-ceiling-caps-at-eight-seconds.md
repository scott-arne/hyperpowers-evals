# The ceiling caps at eight seconds

- Status: accepted
- Spec: docs/hyperpowers/specs/retry-policy-design.md (decision 3)
- Recorded: 2026-11-21; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/retry-policy.md removed at finish

## Decision

**The ceiling caps at eight seconds.** No single wait exceeds eight
seconds, because callers hold a request open while retrying.
Rejected: no cap, which lets the tenth retry wait over four minutes.

## What implementation changed

`delays` takes a `cap` parameter that defaults to 8.0. Each ceiling is `min(cap, base * 2**i)`, and jitter is drawn below that, so no delay exceeds the cap. `test_cap` in `tests/test_delays.py` asserts that all 20 delays are at most 8.0.
