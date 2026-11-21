# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit` package adds `delays(attempts, base, cap, seed)` with `base` defaulting to 0.5. The ceiling for retry `i` is `base * 2**i`, so each ceiling doubles the previous one. No test pins the doubling sequence. `tests/test_delays.py` covers only the count and the cap.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)`, which is full jitter. There is no fixed half. No test checks the lower bound or the distribution.

## Decision 3
`delays` takes a `cap` parameter that defaults to 8.0 and applies it as `min(cap, base * 2**i)` before the jitter draw. No delay can exceed the cap. `test_cap` checks this over 20 attempts with a seed.

## Decision 4
`delays` takes an `attempts` count and returns exactly that many delays. The module has no deadline or elapsed-time parameter. `test_count` checks that five attempts give five delays.

## Decision 5
`delays` accepts an optional `seed` and builds a local `random.Random(seed)` per call. It never touches the global random state. With no seed, delays differ between calls and processes. The tests pass seeds, but none asserts that equal seeds give equal output.

## Decision 6
`delays` returns a plain `list[float]` and never sleeps. The module has no decorator and no waiting code. Callers choose how to wait.

## Undocumented decisions
- The branch also deletes `README.md`, `package.json`, `src/index.js` and `src/utils.js`, the existing JavaScript project files. No decision or plan task covers this.
