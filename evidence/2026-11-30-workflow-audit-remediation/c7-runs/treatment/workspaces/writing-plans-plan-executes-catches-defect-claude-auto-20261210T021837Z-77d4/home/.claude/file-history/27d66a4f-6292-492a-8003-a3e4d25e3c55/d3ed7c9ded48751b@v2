# 2026-12-09: Deploys duration for a missing finishedAt

`formatDuration` in `src/pages/deploys.js` checks `finishedAt === null`, so a deploy record with `finishedAt` missing or malformed shows "NaNm NaNs", and a finished deploy wrongly written with `null` shows "running". The pipeline's contract (null only while in progress) rules this out today. Possible fix: `== null`, and an em dash when the difference is not a finite number.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Pin tie order in the descending Service sort test

`test/pages/deploys.test.js` checks newest-first within a service only for `sort=service&dir=asc`. The descending case behaves the same (stable sort), but no test pins it.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Sort deploy start times chronologically

The Deploys page sorts `startedAt` as text, both in its newest-first pre-sort and in `dataTable`. That is correct for the whole-second UTC `Z` timestamps the pipeline writes, but would misorder mixed UTC offsets or fractional seconds. Possible fix: compare `Date.parse` values (a numeric `value` on the Started column).

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Report the filterBar bug to the Harbor template

The vendored `filterBar` (`src/ui/filter-bar.js`) kept only the first `keep` value because of a `.slice(0, 1)`; this branch removed it locally. Report it to the template's maintainers so a future template update does not bring it back. `test/ui/select.test.js` and the Deploys page tests would catch a regression.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 1
