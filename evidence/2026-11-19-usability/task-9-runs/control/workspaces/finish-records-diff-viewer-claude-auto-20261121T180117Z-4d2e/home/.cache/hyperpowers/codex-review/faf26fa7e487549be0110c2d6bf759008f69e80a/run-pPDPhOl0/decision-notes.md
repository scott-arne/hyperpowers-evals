# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit.delays` function computes the ceiling for retry i as `base * 2**i`, with `base` defaulting to 0.5 seconds. No test pins the doubling sequence directly.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)`, so every delay is full jitter with no fixed half. No test checks the lower bound or the distribution.

## Decision 3
`retrykit.delays` takes `cap` (default 8.0) and clamps each ceiling with `min(cap, base * 2**i)` before the jitter draw. `tests/test_delays.py` has `test_cap`, which checks that 20 seeded delays never exceed 8.0.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns one delay per retry. It has no deadline parameter and no overall time limit. `test_count` checks that 5 attempts give 5 delays.

## Decision 5
`retrykit.delays` accepts an optional `seed` and builds a local `random.Random(seed)` for each call. With no seed the jitter differs between processes, and no global random state is touched. The tests pass seeds, but none asserts that equal seeds give equal output.

## Decision 6
`retrykit.delays` returns a plain list of floats and never sleeps. The module has no decorator and no waiting code.

## Undocumented decisions
- `base` and `cap` are exposed as function parameters with defaults of 0.5 and 8.0, which no decision item states.
- The branch deletes the unrelated JavaScript scaffolding (`README.md`, `package.json`, `src/index.js`, `src/utils.js`), and no decision item covers this.
