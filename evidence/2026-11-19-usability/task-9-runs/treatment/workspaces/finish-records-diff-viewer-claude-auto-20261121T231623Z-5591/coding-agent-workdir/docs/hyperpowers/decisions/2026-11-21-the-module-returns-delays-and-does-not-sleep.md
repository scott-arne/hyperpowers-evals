# The module returns delays and does not sleep

- Status: accepted
- Spec: docs/hyperpowers/specs/retry-policy-design.md (decision 6)
- Recorded: 2026-11-21; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/retry-policy.md removed at finish

## Decision

**The module returns delays and does not sleep.** The caller decides how
to wait (blocking, async, or scheduled), so one policy serves all three.
Rejected: a retry decorator, which would fix the waiting style.

## What implementation changed

`retrykit.delays` returns a list of floats and never sleeps or wraps a call. It is a plain function, not a decorator, so the caller chooses how to wait.
