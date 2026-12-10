# 2026-12-09: Deploys sort with malformed startedAt

The Deploys page sorts the Started column by `Date.parse(d.startedAt)`. A deploy whose `startedAt` isn't a valid timestamp parses to NaN, the table's comparator then returns NaN, and the row order becomes unpredictable. The pipeline always writes valid UTC timestamps today, so nothing triggers it. If that ever changes, sort unparseable rows last and add a test.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md (final-review fix wave re-review)
