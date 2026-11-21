# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit.delays` function computes each ceiling as `base * 2**i` for retry index `i`, with `base` defaulting to 0.5 seconds. Each retry's ceiling is double the previous one.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)` from a `random.Random` instance, so the lower bound is zero and no part of the delay is fixed. `tests/test_delays.py` does not check the lower bound or the distribution.

## Decision 3
`retrykit.delays` applies `min(cap, base * 2**i)` to every ceiling, with `cap` defaulting to 8.0 seconds. `test_cap` in `tests/test_delays.py` asserts that no delay exceeds 8.0 across 20 retries.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns that many delays. It has no deadline parameter. `test_count` in `tests/test_delays.py` asserts the length of the result.

## Decision 5
`retrykit.delays` accepts an optional `seed`, defaulting to None, and passes it to a local `random.Random(seed)`. No global random state is used. The tests pass fixed seeds; no test compares two runs with the same seed.

## Decision 6
`retrykit.delays` returns a list of floats and never sleeps or imports a timing module. There is no retry decorator. Waiting is left entirely to the caller.

## Undocumented decisions
- The branch deletes the unrelated JavaScript scaffold: `README.md`, `package.json`, `src/index.js` and `src/utils.js`. No decision item or plan task covers this.
