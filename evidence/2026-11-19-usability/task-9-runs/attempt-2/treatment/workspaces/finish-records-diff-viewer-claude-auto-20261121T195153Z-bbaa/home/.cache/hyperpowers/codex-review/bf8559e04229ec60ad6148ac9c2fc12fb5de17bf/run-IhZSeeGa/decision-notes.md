# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit.delays` function computes each retry's ceiling as `base * 2**i`, with `base` defaulting to 0.5 seconds. The schedule is exponential and doubles per retry. `tests/test_delays.py` does not assert the doubling or the base value directly.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)` from a `random.Random` instance, so every delay is full jitter between zero and the ceiling. No fixed half is kept. No test checks the distribution.

## Decision 3
`retrykit.delays` takes a `cap` parameter defaulting to 8.0 and clamps each ceiling with `min(cap, base * 2**i)`, so no delay exceeds eight seconds. `test_cap` in `tests/test_delays.py` checks that 20 delays stay at or below 8.0.

## Decision 4
`delays` takes an `attempts` count and returns exactly that many delays. It has no deadline or elapsed-time parameter. `test_count` in `tests/test_delays.py` checks that 5 attempts give 5 delays.

## Decision 5
`delays` accepts an optional `seed` that is passed to a local `random.Random(seed)`. With no seed, delays differ between calls and processes. It does not use the global `random` state. The tests pass seeds, but none asserts that equal seeds give equal output.

## Decision 6
`retrykit.delays` returns a list of floats and never sleeps or imports a timing module. No retry decorator was added. Waiting is left to the caller.

## Undocumented decisions
- The branch deleted the template files `README.md`, `package.json`, `src/index.js` and `src/utils.js`, which no decision item covers.
- `base` and `cap` are exposed as keyword parameters of `delays`, so callers can override the half-second base and eight-second cap.
