# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
`retrykit.delays` computes the ceiling for retry i as `base * 2**i`, with `base` defaulting to 0.5 seconds. The base is a parameter rather than a constant.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)`, so the lower bound is zero and no part of the delay is fixed. No test checks the lower bound or the distribution.

## Decision 3
`retrykit.delays` takes a `cap` parameter defaulting to 8.0 and applies it as `min(cap, base * 2**i)` on the ceiling before jitter. The tests include `test_cap`, which checks that 20 delays with a seed never exceed 8.0.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns one delay per retry. It has no deadline parameter. `test_count` checks that five attempts produce five delays.

## Decision 5
`delays` takes an optional `seed` and builds a local `random.Random(seed)` instance, so it does not touch global random state. With no seed, each call is seeded from the system. The tests pass explicit seeds. No test checks that the same seed gives the same output.

## Decision 6
`retrykit.delays` returns a `list[float]` of delays and never sleeps, and the module has no decorator. Waiting is left to the caller.

## Undocumented decisions
- The commit also deleted the earlier JavaScript scaffold (`README.md`, `package.json`, `src/index.js`, `src/utils.js`), which no decision item covers.
