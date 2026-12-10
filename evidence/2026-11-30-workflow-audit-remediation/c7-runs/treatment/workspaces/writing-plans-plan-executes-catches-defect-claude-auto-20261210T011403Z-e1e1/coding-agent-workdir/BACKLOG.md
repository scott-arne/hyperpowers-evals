# 2026-12-09: Catch render errors in the server

A snapshot record missing a field the page sorts on (a deploy without `startedAt`, a service without `deployedAt`) makes the page's render throw. `handle()` in `src/server.js` only catches snapshot read failures, and the `createServer` callback has no try/catch, so the exception becomes an unhandled rejection and Node 20 exits the whole dashboard. Wrapping `route.render(...)` in a try/catch that returns a 500 page would cover every page.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md (final review)

# 2026-12-09: Sort deploy start times chronologically

`src/pages/deploys.js` sorts `startedAt` as strings, in its pre-sort and through `dataTable`'s default comparator. Timestamps with different UTC offsets would misorder. The pipeline writes only `Z` timestamps today; if that changes, compare `Date.parse(startedAt)` in the pre-sort and give the Started column a numeric `value`.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md, Task 2

# 2026-12-09: Test a valid dir with an unknown sort on the Deploys page

`?sort=author&dir=asc` resolves to Started ascending. No test pins that combination; add one to `test/pages/deploys.test.js`.

Source: [docs/hyperpowers/specs/2026-10-01-deploys-page-design.md](docs/hyperpowers/specs/2026-10-01-deploys-page-design.md), docs/hyperpowers/plans/2026-12-09-deploys-page.md, Task 2
