# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit.delays` function computes each retry's ceiling as the base multiplied by two to the power of the retry index, with `base` defaulting to 0.5 seconds. The tests do not assert the doubling schedule directly; they cover the count and the cap.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)` from a `random.Random` instance, so the whole range from zero to the ceiling is used and no fixed portion is kept. No test checks the lower bound or the distribution.

## Decision 3
`retrykit.delays` takes `cap`, defaulting to 8.0 seconds, and takes the smaller of the cap and the doubled base as the ceiling before jitter. So no delay exceeds eight seconds. `test_cap` checks this over 20 retries with a seed.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns that many delays. It has no deadline or elapsed-time parameter. `test_count` checks that five attempts give five delays.

## Decision 5
`retrykit.delays` accepts an optional `seed` and builds a private `random.Random(seed)` per call, so it never touches global random state. With no seed the delays differ between processes. The tests pass fixed seeds.

## Decision 6
`retrykit.delays` only returns a list of floats and imports no sleeping or scheduling facility. It is a plain function, not a decorator, so the caller chooses how to wait.

## Undocumented decisions
- The branch deleted the existing JavaScript scaffold (`README.md`, `package.json`, `src/index.js`, `src/utils.js`), which no decision item covers.
- `delays` returns a list of floats, one per retry, and defaults `base` to 0.5 and `cap` to 8.0 as keyword parameters, which no decision item specifies.
