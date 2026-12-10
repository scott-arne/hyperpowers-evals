# 2026-12-09: Deploys sort with an unparseable startedAt

The Deploys page sorts the Started column by `Date.parse(d.startedAt)` (`src/pages/deploys.js`). If a snapshot ever carried a `startedAt` that does not parse, the comparator would see `NaN` and row order would be unpredictable. The pipeline writes ISO timestamps today, so this cannot happen yet; guard it (for example, sort unparseable values as oldest) if the snapshot format ever loosens.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), final-review fix wave of docs/hyperpowers/plans/2026-12-09-deploys-page.md (Task 2 renderer)
