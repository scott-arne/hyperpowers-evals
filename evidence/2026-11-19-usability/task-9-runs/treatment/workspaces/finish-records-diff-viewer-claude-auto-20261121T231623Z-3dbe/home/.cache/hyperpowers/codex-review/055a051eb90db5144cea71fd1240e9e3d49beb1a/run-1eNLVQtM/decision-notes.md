# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
`retrykit.delays` computes each ceiling as `base * 2**i` with `base` defaulting to 0.5, so each retry doubles the previous ceiling. `tests/test_delays.py` does not assert the doubling or the base value directly.

## Decision 2
`retrykit.delays` draws each delay with `rng.uniform(0, ceiling)`, which is full jitter with a lower bound of zero. No fixed half is kept. No test asserts the lower bound or the distribution.

## Decision 3
`retrykit.delays` takes a `cap` parameter defaulting to 8.0 and clamps each ceiling with `min(cap, base * 2**i)` before jitter is applied. `test_cap` checks that no delay exceeds 8.0 over 20 attempts.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns one delay per retry. It has no deadline or total-time parameter. `test_count` checks that the number of delays equals `attempts`.

## Decision 5
`retrykit.delays` takes an optional `seed` and builds a local `random.Random(seed)`, so no global random state is touched. The default is `None`. The tests pass a seed. No test asserts that equal seeds give equal output.

## Decision 6
`retrykit.delays` returns a `list[float]` of delays and never sleeps or wraps a callable. No decorator exists in the package.

## Undocumented decisions
- The commits on this branch delete the existing JavaScript scaffold (`README.md`, `package.json`, `src/index.js`, `src/utils.js`). No decision item covers this.
- `base` and `cap` are exposed as parameters of `delays`, not as fixed constants.
