# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
`retrykit.delays` computes the ceiling for retry i as `base * 2**i`, with `base` defaulting to 0.5 seconds. No test pins the doubling schedule directly.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)`, so the lower bound is zero and no part of the delay is fixed. No test checks the distribution.

## Decision 3
`retrykit.delays` clamps each ceiling with `min(cap, base * 2**i)`, and `cap` defaults to 8.0 seconds. `test_cap` in `tests/test_delays.py` asserts that no delay from 20 attempts exceeds 8.0.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns one delay per retry. It has no deadline parameter. `test_count` asserts that 5 attempts yield 5 delays.

## Decision 5
`retrykit.delays` accepts an optional `seed` and builds a local `random.Random(seed)` instance, so it never touches global random state. With no seed, the generator is seeded from the system. The tests pass fixed seeds, but none asserts that equal seeds give equal output.

## Decision 6
`retrykit.delays` returns a list of floats and never sleeps or wraps a call. There is no decorator. The waiting style is left to the caller.

## Undocumented decisions
- `base` and `cap` are exposed as parameters of `delays`, so callers can override the 0.5 and 8.0 defaults.
- The commit that added `retrykit` also deleted `README.md`, `package.json`, `src/index.js` and `src/utils.js`, which no decision or plan task covers.
