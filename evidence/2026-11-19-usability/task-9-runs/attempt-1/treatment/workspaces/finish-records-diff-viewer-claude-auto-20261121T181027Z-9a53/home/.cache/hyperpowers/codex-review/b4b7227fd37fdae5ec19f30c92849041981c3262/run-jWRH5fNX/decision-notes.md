# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit` package adds `delays`, whose default `base` is 0.5 seconds. The ceiling for retry `i` is `base * 2**i`, so each retry doubles the previous ceiling. There is no fixed-delay path.

## Decision 2
`delays` draws each delay with `uniform(0, ceiling)` from a `random.Random` instance. This is full jitter. No fixed half of the delay is kept, so equal jitter is not implemented.

## Decision 3
`delays` takes a `cap` parameter that defaults to 8.0. Each ceiling is `min(cap, base * 2**i)`, and jitter is drawn below that, so no delay exceeds the cap. `test_cap` in `tests/test_delays.py` asserts that all 20 delays are at most 8.0.

## Decision 4
`delays` takes an `attempts` count and returns exactly that many delays. `test_count` checks the length for 5 attempts. The function has no deadline or total-time parameter.

## Decision 5
`delays` takes an optional `seed` and builds a local `random.Random(seed)`. With no seed, the generator is seeded from system entropy. It never touches the global `random` state. Both tests pass a seed.

## Decision 6
`delays` returns a `list[float]` of delays and never sleeps. The package has no decorator and no waiting code, so the caller decides how to wait.

## Undocumented decisions
- The commit also deleted the placeholder files `README.md`, `package.json`, `src/index.js` and `src/utils.js`. No decision item or plan task covers this.
