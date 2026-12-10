# 2026-12-09: Assert filterBar hidden-input order

The `filterBar keeps every non-empty query value` test in `test/ui/select.test.js` checks that `sort` and `dir` both become hidden inputs, but not their order. The order follows `Object.entries` and has no effect on a GET form, so this is extra coverage only.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 1

# 2026-12-09: Guard formatDuration against malformed timestamps

`formatDuration` in `src/pages/deploys.js` renders "NaNm NaNs" when `startedAt` or `finishedAt` can't be parsed. The pipeline writes well-formed ISO timestamps today. A `Number.isNaN` check that returns an empty cell would make a malformed record fail quietly.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Test newest-first within a service for the descending Service sort

The Deploys page test for `sort=service&dir=desc` checks the order of services, but not that each service's deploys stay newest first. The ascending test checks this, and the behavior is correct. The assertion would guard against a future change to the table's comparator.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Deploys sort compares timestamps as text

The Deploys page sorts `startedAt` with `localeCompare`, and so does the table's own sort in `src/ui/table.js`. This assumes every timestamp uses the pipeline's uniform `YYYY-MM-DDTHH:MM:SSZ` format. A timestamp with a UTC offset would sort wrongly.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2
