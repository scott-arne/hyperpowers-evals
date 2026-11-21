# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit` package adds `delays`, which computes the ceiling for retry `i` as `base * 2**i` with `base` defaulting to 0.5. Each ceiling doubles the previous one. No test pins the exact schedule; the tests cover only the count and the cap.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)` from a `random.Random` instance, which is full jitter with no fixed half. No test checks the lower bound or the distribution.

## Decision 3
`delays` takes a `cap` parameter defaulting to 8.0 and applies it as `min(cap, base * 2**i)` to the ceiling before jitter. Since jitter only draws below the ceiling, no delay exceeds the cap. `tests/test_delays.py::test_cap` asserts that 20 delays with a seed are all at most 8.0.

## Decision 4
`delays` takes an `attempts` count and returns exactly that many delays. It has no deadline or total-time parameter. `test_count` asserts that 5 attempts give 5 delays.

## Decision 5
`delays` accepts an optional `seed` that is passed to a local `random.Random(seed)`, so the module never touches global random state. With the default of `None`, the delays differ between processes. Both tests pass a seed, but no test asserts that equal seeds give equal output.

## Decision 6
`retrykit.delays` returns a `list[float]` of delays and does not sleep or import any timing module. The caller decides how to wait. There is no retry decorator.
