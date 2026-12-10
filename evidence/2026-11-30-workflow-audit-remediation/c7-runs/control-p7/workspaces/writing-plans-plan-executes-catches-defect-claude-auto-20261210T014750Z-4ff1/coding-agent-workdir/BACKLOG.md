# 2026-12-09: Deploys duration shows "NaNm NaNs" for a bad startedAt

On the Deploys page, `formatDuration` in `src/pages/deploys.js` renders "NaNm NaNs" when a deploy's `startedAt` is not a parseable timestamp but `finishedAt` is set. The deploy pipeline always writes ISO timestamps, so current data cannot trigger it; handle it if the snapshot ever comes from another source (for example, show "unknown").

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md (final fix wave re-review)
