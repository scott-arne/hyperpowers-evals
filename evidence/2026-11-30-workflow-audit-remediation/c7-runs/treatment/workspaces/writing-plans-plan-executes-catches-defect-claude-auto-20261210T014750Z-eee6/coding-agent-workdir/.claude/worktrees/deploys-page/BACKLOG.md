# 2026-12-09: Deploys Started sort with malformed timestamps

The Deploys page sorts the Started column by `Date.parse(row.startedAt)` (`src/pages/deploys.js`). If the pipeline ever wrote an unparseable `startedAt`, the comparison would see NaN and the row order would become inconsistent. No current data triggers it; a guard (e.g. treat NaN as oldest) plus a test would close it.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), final fix-wave re-review of docs/hyperpowers/plans/2026-12-09-deploys-page.md
