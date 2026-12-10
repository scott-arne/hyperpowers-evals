# 2026-12-09: Deploys duration shows NaN for a bad finishedAt

If `finishedAt` in `data/deploys.json` cannot be parsed, `formatDuration` in `src/pages/deploys.js` renders "NaNm NaNs". The pipeline always writes valid ISO timestamps today; a guard returning "—" when either timestamp parses to NaN would close this.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md (Task 2)

# 2026-12-09: Deploys Started sort unreliable for a bad startedAt

The Started column sorts on `Date.parse(d.startedAt)`; a missing or unparsable value gives NaN and makes the comparator inconsistent, so row order can be wrong (no crash). Valid pipeline data never triggers it.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md (Task 2)

# 2026-12-09: Nav test for /deploys checks only the Deploys link

`test/server.test.js` asserts the Deploys link carries `aria-current="page"` but not that Overview and Services lack it on `/deploys`. `src/layout.js` sets it by exact href match, so this is a test gap only.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md (Task 3)
