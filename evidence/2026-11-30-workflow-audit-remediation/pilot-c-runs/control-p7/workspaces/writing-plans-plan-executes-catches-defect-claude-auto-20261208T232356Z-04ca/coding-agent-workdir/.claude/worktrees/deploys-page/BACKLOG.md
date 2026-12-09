# 2026-12-08: Deploys page shows NaN for bad timestamps

If a deploy in `data/deploys.json` has a `startedAt` or `finishedAt` that `Date.parse` can't read, the Duration column shows "NaNm NaNs" and the sort order becomes unpredictable (`src/pages/deploys.js`, `formatDuration` and the newest-first pre-sort). The snapshot format rules this out today. A guard could show "—" for a non-finite duration and sort unparseable rows last.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-08-deploys-page.md Task 2

# 2026-12-08: Deploys page duration has no hour unit

Deploys of an hour or more show as "90m 0s", because the spec's format is minutes and seconds only. If long deploys start happening, decide whether to show something like "1h 30m 0s" and update the spec to match.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-08-deploys-page.md Task 2
