# 2026-12-09: Assert filterBar hidden-input order

`filterBar` emits one hidden input per kept query value, in insertion order, but `test/ui/select.test.js` only checks that each input is present, not their order. Nothing reads them by position today.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 1

# 2026-12-09: Deploys duration shows NaN for a malformed timestamp

`formatDuration` in `src/pages/deploys.js` renders "NaNm NaNs" when `startedAt` or `finishedAt` can't be parsed. The pipeline always writes ISO timestamps, so this only matters if that contract breaks; a dash would be a friendlier fallback.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Deploys test helper reads only plain-text Service cells

`serviceOrder` in `test/pages/deploys.test.js` matches rows whose first cell has no markup. If the Service cell ever gains markup (a link, say), the helper returns an empty list and the order tests fail until it is updated.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2

# 2026-12-09: Finished deploy without finishedAt shows "running"

`formatDuration` returns "running" for any deploy with a null `finishedAt`, even when its status is succeeded, failed or rolled-back. The spec says `finishedAt` is null only while a deploy is in progress, so this only shows if the pipeline breaks that rule.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md Task 2
