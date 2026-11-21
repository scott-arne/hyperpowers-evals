# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
New module `retrykit` adds `delays(attempts, base=0.5, cap=8.0, seed=None)`. The ceiling for retry `i` is `base * 2**i`, so the first ceiling is 0.5 seconds and each retry doubles the previous one. No test asserts the doubling schedule directly.

## Decision 2
`retrykit.delays` draws each delay with `rng.uniform(0, ceiling)`, so every delay lies between zero and that retry's ceiling, with no fixed portion. No test checks the lower bound or the distribution.

## Decision 3
`retrykit.delays` computes each ceiling as `min(cap, base * 2**i)` with `cap` defaulting to 8.0, so no delay exceeds eight seconds. `tests/test_delays.py::test_cap` asserts that every delay from 20 retries is at most 8.0.

## Decision 4
`delays` takes `attempts` as an integer count and returns that many delays. It has no deadline or total-time parameter. `test_count` asserts that 5 attempts give 5 delays.

## Decision 5
`delays` builds a local `random.Random(seed)` per call, with `seed` defaulting to None, so no global random state is used. Both tests pass a seed. No test asserts that equal seeds give equal output.

## Decision 6
`retrykit.delays` returns a `list[float]` and never sleeps, and the module provides no decorator or wait helper. Callers choose how to wait.

## Undocumented decisions
- The commit range also deletes `README.md`, `package.json`, `src/index.js` and `src/utils.js`, which no decision item covers.
- `delays` exposes `base` and `cap` as keyword parameters with defaults of 0.5 and 8.0, so callers can override the half-second base and eight-second cap.
