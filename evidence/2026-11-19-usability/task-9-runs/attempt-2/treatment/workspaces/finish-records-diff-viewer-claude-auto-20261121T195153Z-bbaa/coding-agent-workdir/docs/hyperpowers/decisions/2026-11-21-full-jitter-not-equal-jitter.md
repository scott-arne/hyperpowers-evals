# Full jitter, not equal jitter

- Status: accepted
- Spec: docs/hyperpowers/specs/retry-policy-design.md (decision 2)
- Recorded: 2026-11-21; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/retry-policy.md removed at finish

## Decision

**Full jitter, not equal jitter.** Each delay is drawn uniformly between
zero and the ceiling, which spreads synchronized clients furthest apart.
Rejected: equal jitter, which keeps half the delay fixed and lets clients
collide again after a shared outage.

## What implementation changed

`retrykit.delays` draws each delay with `uniform(0, ceiling)` from a `random.Random` instance, so every delay is full jitter between zero and the ceiling. No fixed half is kept. No test checks the distribution.
