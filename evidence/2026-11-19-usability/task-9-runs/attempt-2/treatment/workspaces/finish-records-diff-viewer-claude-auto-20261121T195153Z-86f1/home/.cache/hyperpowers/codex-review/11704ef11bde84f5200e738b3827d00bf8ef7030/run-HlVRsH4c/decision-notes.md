# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
`retrykit.delays` computes the ceiling for retry `i` as `base * 2**i`, with `base` defaulting to 0.5. `test_count` checks that one delay is returned per retry.

## Decision 2
`retrykit.delays` draws each delay with `rng.uniform(0, ceiling)`, so the lower bound is always zero. No fixed half is kept.

## Decision 3
`retrykit.delays` clamps each ceiling with `min(cap, base * 2**i)`, and `cap` defaults to 8.0. `test_cap` asserts that no delay out of 20 exceeds 8.0.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns that many delays. It has no deadline parameter.

## Decision 5
`retrykit.delays` accepts `seed` and builds a local `random.Random(seed)`, so the module-level random state is never touched. With `seed=None` the generator is seeded from the system. Both tests pass a seed.

## Decision 6
`retrykit.delays` returns a `list[float]` and imports no sleep or timing facility. There is no decorator.

## Undocumented decisions
- `base` and `cap` are exposed as keyword parameters of `delays`, with defaults of 0.5 and 8.0.
- The same commit range deletes `README.md`, `package.json`, `src/index.js` and `src/utils.js`. No decision covers this.
