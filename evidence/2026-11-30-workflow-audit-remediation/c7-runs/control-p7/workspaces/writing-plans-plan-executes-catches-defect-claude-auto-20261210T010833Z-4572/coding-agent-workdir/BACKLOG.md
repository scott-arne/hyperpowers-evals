# 2026-12-09: Deploys duration for malformed timestamps

`formatDuration` in `src/pages/deploys.js` shows "NaNm NaNs" when `startedAt` or `finishedAt` cannot be parsed. The pipeline writes valid ISO timestamps today; a fallback such as "unknown" would cover a bad snapshot.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Deploys Started sort with malformed timestamps

The Started column sorts by `Date.parse(startedAt)`. An unparseable value gives NaN, so that row's position in the sort is undefined. Only malformed rows are affected.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Deploys 503 test proves the right snapshot

The `/deploys` 503 test in `test/server.test.js` points at a directory that does not exist, so it would pass even if the route read another snapshot. A fixture directory with `services.json` but no `deploys.json` would prove it.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 3
