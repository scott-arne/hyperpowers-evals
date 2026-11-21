# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
`retrykit.delays` computes the ceiling for retry i as `base * 2**i`, with `base` defaulting to 0.5 seconds. It is a new module, so nothing existed before it.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)`, so no fixed portion is kept. No test checks the lower bound or the distribution.

## Decision 3
`retrykit.delays` applies `min(cap, base * 2**i)` as the ceiling, with `cap` defaulting to 8.0 seconds. The `test_cap` test in `tests/test_delays.py` asserts that no delay exceeds 8.0 across 20 attempts.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns exactly that many delays. It has no deadline parameter. The `test_count` test checks the length of the result.

## Decision 5
`retrykit.delays` accepts an optional `seed` and builds a local `random.Random(seed)` instance, so it never touches the global random state. With no seed the schedule differs between calls. Both tests pass a seed.

## Decision 6
`retrykit.delays` returns a list of floats and does not sleep or import any waiting facility. There is no retry decorator.

## Undocumented decisions
- `delays` exposes `base` and `cap` as keyword parameters with defaults of 0.5 and 8.0, so callers can override the values that decisions 1 and 3 fix.
- The branch deletes the earlier JavaScript scaffolding (`README.md`, `package.json`, `src/index.js`, `src/utils.js`), which no decision or plan task mentions.
