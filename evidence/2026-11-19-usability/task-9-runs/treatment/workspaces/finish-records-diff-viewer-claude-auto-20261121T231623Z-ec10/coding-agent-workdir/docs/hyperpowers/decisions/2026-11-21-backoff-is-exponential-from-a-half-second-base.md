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

New module `retrykit` adds `delays(attempts, base=0.5, cap=8.0, seed=None)`. The ceiling for retry `i` is `base * 2**i`, so the first ceiling is 0.5 seconds and each retry doubles the previous one. No test asserts the doubling schedule directly.
