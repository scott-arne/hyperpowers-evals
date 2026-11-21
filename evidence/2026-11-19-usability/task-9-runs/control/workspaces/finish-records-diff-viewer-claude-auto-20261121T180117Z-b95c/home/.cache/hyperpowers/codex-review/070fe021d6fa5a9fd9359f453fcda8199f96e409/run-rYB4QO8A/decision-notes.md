# Decision notes: docs/hyperpowers/specs/retry-policy-design.md

## Decision 1
No change.

## Decision 2
No change.

## Decision 3
No change.

## Decision 4
No change.

## Decision 5
No change.

## Decision 6
No change.

## Undocumented decisions
- `retrykit.delays` exposes `base` and `cap` as parameters with defaults of 0.5 and 8.0 seconds, so the half-second base and eight-second cap are overridable rather than fixed.
- The branch deleted the earlier sample project files (`README.md`, `package.json`, `src/index.js`, `src/utils.js`), which no decision item covers.
