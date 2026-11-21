# Backoff is exponential from a half-second base

- Status: accepted
- Spec: docs/hyperpowers/specs/retry-policy-design.md (decision 1)
- Recorded: 2026-11-21; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/retry-policy.md removed at finish

## Decision

**Backoff is exponential from a half-second base.** Each retry doubles the
previous ceiling, starting at 0.5 seconds, because the upstream services
recover within seconds and a linear schedule wastes the first attempts.
Rejected: a fixed one-second delay, which hammers a struggling service.

## What implementation changed

The new `retrykit` package adds `delays`, which computes the ceiling for retry `i` as `base * 2**i` with `base` defaulting to 0.5. Each ceiling doubles the previous one. No test pins the exact schedule; the tests cover only the count and the cap.
