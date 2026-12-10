# 2026-12-09: Deploys durations for bad timestamps

`formatDuration` in `src/pages/deploys.js` prints "-1m -5s" when `finishedAt` is before `startedAt`, and "NaNm NaNs" when a date can't be parsed. The pipeline doesn't write either today. If it ever does, show a placeholder such as "—" and add a test.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Deploys Started sort compares strings

Both the newest-first pre-sort in `src/pages/deploys.js` and the table's Started column compare ISO strings. That is correct while every timestamp ends in `Z`, but mixed UTC offsets would sort wrong. The fix is to compare `Date.parse` values in the pre-sort and to add `value: (d) => Date.parse(d.startedAt)` to the Started column.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Test same-service order under Service Z→A

Nothing tests that deploys of one service stay newest first when sorting by Service descending (`?sort=service&dir=desc`). The behaviour is correct today, but a test would guard against a future change to `dataTable`'s sort.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2
