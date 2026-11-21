# The ceiling caps at eight seconds

- Status: accepted
- Spec: docs/hyperpowers/specs/retry-policy-design.md (decision 3)
- Recorded: 2026-11-21; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/retry-policy.md removed at finish

## Decision

**The ceiling caps at eight seconds.** No single wait exceeds eight
seconds, because callers hold a request open while retrying.
Rejected: no cap, which lets the tenth retry wait over four minutes.

## What implementation changed

`delays` takes a `cap` parameter defaulting to 8.0 and applies it as `min(cap, base * 2**i)` to the ceiling before jitter. Since jitter only draws below the ceiling, no delay exceeds the cap. `tests/test_delays.py::test_cap` asserts that 20 delays with a seed are all at most 8.0.
