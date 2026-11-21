# The ceiling caps at eight seconds

- Status: accepted
- Spec: docs/hyperpowers/specs/retry-policy-design.md (decision 3)
- Recorded: 2026-11-21; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/retry-policy.md removed at finish

## Decision

**The ceiling caps at eight seconds.** No single wait exceeds eight
seconds, because callers hold a request open while retrying.
Rejected: no cap, which lets the tenth retry wait over four minutes.

## What implementation changed

`retrykit.delays` takes a `cap` parameter defaulting to 8.0 and clamps each ceiling with `min(cap, base * 2**i)`, so no delay exceeds eight seconds. `test_cap` in `tests/test_delays.py` checks that 20 delays stay at or below 8.0.
