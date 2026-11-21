# A seed makes jitter reproducible

- Status: accepted
- Spec: docs/hyperpowers/specs/retry-policy-design.md (decision 5)
- Recorded: 2026-11-21; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/retry-policy.md removed at finish

## Decision

**A seed makes jitter reproducible.** Tests pass a seed; production
passes none, so delays differ between processes.
Rejected: a global random state, which makes tests order-dependent.

## What implementation changed

`delays` accepts an optional `seed` that is passed to a local `random.Random(seed)`. With no seed, delays differ between calls and processes. It does not use the global `random` state. The tests pass seeds, but none asserts that equal seeds give equal output.
