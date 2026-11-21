# A seed makes jitter reproducible

- Status: accepted
- Spec: docs/hyperpowers/specs/retry-policy-design.md (decision 5)
- Recorded: 2026-11-21; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/retry-policy.md removed at finish

## Decision

**A seed makes jitter reproducible.** Tests pass a seed; production
passes none, so delays differ between processes.
Rejected: a global random state, which makes tests order-dependent.

## What implementation changed

`retrykit.delays` accepts an optional `seed` and builds a local `random.Random(seed)` for each call. With no seed the jitter differs between processes, and no global random state is touched. The tests pass seeds, but none asserts that equal seeds give equal output.
