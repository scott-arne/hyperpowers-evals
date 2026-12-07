# Duration Cleanup: Design

Tidy the duration formatter: document it, give it its own module, and
cover its small-value cases.

## Decisions

1. **`formatDuration` moves to `src/format/duration.js`.** The old path
   keeps re-exporting it so outside imports do not break. Rejected: leaving
   it in place, which keeps `src/` flat as formatters multiply.

2. **The README documents the function under a `## Usage` section.**
   Rejected: a separate docs page, too much for one function.

3. **Tests use the built-in `node --test` runner.** Rejected: a test
   framework dependency for three assertions.
