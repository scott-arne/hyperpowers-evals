# Retries are counted, not timed

- Status: accepted
- Spec: docs/hyperpowers/specs/retry-policy-design.md (decision 4)
- Recorded: 2026-11-21; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/retry-policy.md removed at finish

## Decision

**Retries are counted, not timed.** The caller passes a number of
attempts; there is no overall deadline in this module.
Rejected: a deadline parameter, which every caller already enforces.

## What implementation changed

`delays` takes an `attempts` count and returns exactly that many delays. It has no deadline or elapsed-time parameter. `test_count` in `tests/test_delays.py` checks that 5 attempts give 5 delays.
