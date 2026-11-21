# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit.delays` function computes each ceiling as `base * 2**i` for retry index i, with `base` defaulting to 0.5 seconds. No test pins the doubling sequence.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)` from a `random.Random` instance, so the whole range from zero to the ceiling is used. No test checks the lower bound or the distribution.

## Decision 3
`retrykit.delays` takes `cap` (default 8.0) and limits each ceiling with `min(cap, base * 2**i)` before jitter is applied. `test_cap` in `tests/test_delays.py` asserts that no delay exceeds 8.0 across 20 retries.

## Decision 4
`retrykit.delays` takes `attempts` and returns that many delays. It has no deadline or elapsed-time parameter. `test_count` asserts the returned length equals `attempts`.

## Decision 5
`retrykit.delays` takes an optional `seed` and passes it to a local `random.Random(seed)`. The module never touches global random state, and with no seed each call is nondeterministic. The tests pass `seed=1` and `seed=2`. No test asserts that equal seeds give equal output.

## Decision 6
`retrykit.delays` returns a list of floats and does not sleep, and the module has no decorator. It imports only `random`.

## Undocumented decisions
- The same diff deletes `README.md`, `package.json`, `src/index.js` and `src/utils.js`, which no decision item covers.
