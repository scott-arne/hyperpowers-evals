# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit.delays` function computes each retry's ceiling as `base * 2**i`, with `base` defaulting to 0.5 seconds. The ceiling doubles with each retry index.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)` from a `random.Random` instance, so the whole range from zero to the ceiling is used. There is no fixed half.

## Decision 3
`retrykit.delays` takes `cap`, default 8.0, and applies `min(cap, base * 2**i)` to each ceiling before jitter, so no delay exceeds eight seconds. `test_cap` in `tests/test_delays.py` checks this over 20 attempts with a seed.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns that many delays. It has no deadline or elapsed-time parameter. `test_count` checks that the length equals `attempts`.

## Decision 5
`retrykit.delays` accepts an optional `seed` and builds a local `random.Random(seed)`. It never touches the global random state. Both tests pass a seed. With no seed, the delays differ between calls.

## Decision 6
`retrykit.delays` returns a list of floats and never sleeps. It has no decorator and no async or blocking wrapper, so the caller decides how to wait.

## Undocumented decisions
- The commit that added `retrykit` also deleted `README.md`, `package.json`, `src/index.js` and `src/utils.js`, which no decision item covers.
- `base` and `cap` are exposed as keyword parameters of `delays`, so callers can override the half-second and eight-second defaults.
