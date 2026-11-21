# The ceiling caps at eight seconds

- Status: accepted
- Spec: docs/hyperpowers/specs/retry-policy-design.md (decision 3)
- Recorded: 2026-11-21; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/retry-policy.md removed at finish

## Decision

**The ceiling caps at eight seconds.** No single wait exceeds eight
seconds, because callers hold a request open while retrying.
Rejected: no cap, which lets the tenth retry wait over four minutes.

## What implementation changed

`retrykit.delays` clamps each ceiling with `min(cap, base * 2**i)`, and `cap` defaults to 8.0 seconds. The `test_cap` test in `tests/test_delays.py` asserts that no delay over 20 retries exceeds 8.0.
