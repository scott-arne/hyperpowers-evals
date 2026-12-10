# 2026-12-09: Deploys page sorts Started as raw strings

The Started column on `/deploys` sorts by comparing the `startedAt` strings, which is only correct while every timestamp uses the same format (`...Z`, no fractional seconds). If the pipeline ever writes mixed offsets or fractional seconds, rows would misorder. Fix: add `value: (row) => Date.parse(row.startedAt)` to the column in `src/pages/deploys.js`.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Tighten the Deploys column-order test

`test/pages/deploys.test.js` checks column order by finding label substrings after `<thead>`. It does fail when the order breaks, but matching whole `<th>` cells would be stricter.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2
