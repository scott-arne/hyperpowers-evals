# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
The new `retrykit.delays` function computes each delay ceiling as `base * 2**i` for retry index `i`, with `base` defaulting to 0.5 seconds. The function has no linear or fixed-delay path.

## Decision 2
`retrykit.delays` draws each delay with `uniform(0, ceiling)` from a `random.Random` instance. No fixed portion is added to the delay, so this is full jitter.

## Decision 3
`retrykit.delays` takes a `cap` parameter, defaulting to 8.0 seconds. It applies `min(cap, base * 2**i)` as the ceiling before jitter. `tests/test_delays.py` checks in `test_cap` that 20 delays never exceed 8.0.

## Decision 4
`retrykit.delays` takes an `attempts` count and returns exactly that many delays. It has no deadline or total-time parameter. `test_count` in `tests/test_delays.py` checks the length.

## Decision 5
`retrykit.delays` accepts an optional `seed` and builds a local `random.Random(seed)`. It never touches the global random state. With no seed, each call is seeded from the system. The tests pass fixed seeds.

## Decision 6
`retrykit.delays` returns a `list[float]` of delays and never sleeps. It has no decorator and no waiting code, so the caller decides how to wait.
