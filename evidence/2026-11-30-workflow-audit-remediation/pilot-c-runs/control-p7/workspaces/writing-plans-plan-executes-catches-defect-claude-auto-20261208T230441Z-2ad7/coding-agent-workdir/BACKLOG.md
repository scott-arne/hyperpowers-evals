# 2026-12-08: Deploys sort with unparseable startedAt

On the Deploys page, the Started column sorts by `Date.parse(d.startedAt)`. If a snapshot row has a startedAt that cannot be parsed, the comparator gets NaN and that row's position is unspecified. The pipeline writes valid `Z` timestamps today, so only a broken snapshot can trigger this. A possible fix is to map NaN to a fixed value (for example, sort such rows last) in the column's `value` function in `src/pages/deploys.js`, plus a test.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), final-review fix-wave re-review of docs/hyperpowers/plans/2026-12-08-deploys-page.md
