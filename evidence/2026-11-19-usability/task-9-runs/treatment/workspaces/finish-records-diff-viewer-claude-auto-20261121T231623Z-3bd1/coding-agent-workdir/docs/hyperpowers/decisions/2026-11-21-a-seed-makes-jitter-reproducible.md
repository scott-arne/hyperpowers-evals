# A seed makes jitter reproducible

- Status: accepted
- Spec: docs/hyperpowers/specs/retry-policy-design.md (decision 5)
- Recorded: 2026-11-21; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/retry-policy.md removed at finish

## Decision

**A seed makes jitter reproducible.** Tests pass a seed; production
passes none, so delays differ between processes.
Rejected: a global random state, which makes tests order-dependent.

## What implementation changed

`delays` accepts an optional `seed` that is passed to a local `random.Random(seed)`, so the module never touches global random state. With the default of `None`, the delays differ between processes. Both tests pass a seed, but no test asserts that equal seeds give equal output.
