# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit.delays` function computes each retry's ceiling as `base * 2**i`, with `base` defaulting to 0.5 seconds, so every retry doubles the previous ceiling. No test pins the doubling schedule itself.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)` from a `random.Random` instance, so the lower bound is zero and no fixed half is kept. No test checks the lower bound or the distribution.

## Decision 3
`retrykit.delays` clamps each ceiling with `min(cap, base * 2**i)`, and `cap` defaults to 8.0 seconds. The `test_cap` test in `tests/test_delays.py` asserts that no delay over 20 retries exceeds 8.0.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns exactly that many delays, which `test_count` checks. It has no deadline or elapsed-time parameter.

## Decision 5
`retrykit.delays` accepts an optional `seed` and passes it to a local `random.Random(seed)`, so the module never touches the global random state. With `seed=None`, which is the default, the delays differ between processes. The tests pass seeds. No test checks that equal seeds give equal output.

## Decision 6
`retrykit.delays` returns a list of floats and never sleeps or wraps a call. It is a plain function, not a decorator, so the caller chooses how to wait.

## Undocumented decisions
- The branch also deleted the unrelated sample files `README.md`, `package.json`, `src/index.js` and `src/utils.js`, which no decision item covers.
