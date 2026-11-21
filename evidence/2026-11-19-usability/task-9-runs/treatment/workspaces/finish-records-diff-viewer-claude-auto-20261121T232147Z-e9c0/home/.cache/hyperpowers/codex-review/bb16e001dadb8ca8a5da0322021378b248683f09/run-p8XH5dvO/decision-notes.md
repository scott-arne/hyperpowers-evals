# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit.delays` function computes each ceiling as `base * 2**i` with `base` defaulting to 0.5 seconds, so every retry doubles the previous ceiling. It is covered only indirectly by the `tests/test_delays.py` tests, which check the count and the cap.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)`, which is full jitter from zero up to the ceiling. No fixed half-delay component exists. No test asserts the lower bound or the distribution.

## Decision 3
`retrykit.delays` clamps each ceiling with `min(cap, base * 2**i)`, and `cap` defaults to 8.0 seconds. The clamp is applied before jitter, so no returned delay exceeds the cap. `test_cap` checks this for 20 attempts.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns one delay per retry. It has no deadline or elapsed-time parameter. `test_count` checks that the length of the result equals `attempts`.

## Decision 5
`retrykit.delays` accepts an optional `seed` and builds a local `random.Random(seed)` instance. With no seed the jitter differs between processes, and the module-level random state is not touched. Both tests pass a seed.

## Decision 6
`retrykit.delays` returns a list of floats and never sleeps, and the package has no decorator. The caller decides how to wait.

## Undocumented decisions
- `base` and `cap` are exposed as parameters of `retrykit.delays` with the spec values as defaults, so callers can override the schedule.
- The branch deleted the unrelated scaffold files `README.md`, `package.json`, `src/index.js` and `src/utils.js`, which no decision covers.
