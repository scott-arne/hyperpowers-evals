# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit.delays` function computes each ceiling as `base * 2**i` with `base` defaulting to 0.5. Each retry's ceiling doubles the previous one. No test asserts the doubling.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)`, which is full jitter. No equal-jitter path exists. No test asserts the lower bound or the distribution.

## Decision 3
`retrykit.delays` clamps each ceiling with `min(cap, ...)` and `cap` defaults to 8.0. `tests/test_delays.py` has `test_cap`, which checks that no delay exceeds 8.0 over 20 retries.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns one delay per retry. It has no deadline parameter and no elapsed-time logic. `test_count` checks that 5 attempts give 5 delays.

## Decision 5
`retrykit.delays` accepts an optional `seed` and builds a local `random.Random(seed)` per call. With no seed, the delays differ between processes. It never touches the global random state. No test checks that the same seed gives the same delays.

## Decision 6
`retrykit.delays` returns a list of floats and does not sleep. The module has no retry decorator and no waiting code.

## Undocumented decisions
- `base` and `cap` are exposed as parameters of `delays`, with defaults of 0.5 and 8.0.
- The same range of commits deletes `README.md`, `package.json`, `src/index.js` and `src/utils.js`. No decision item or plan task covers those deletions.
