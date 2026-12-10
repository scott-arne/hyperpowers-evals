# Final gate adjudications

Minor findings ledger (per-task deferred minors; items 1, 2, 4, 5 were fixed in the final fix wave 9857294 and a1fd9ff, the localeCompare item was superseded by b9b8b52):
Task 2: minor (deferred): no test pins same-service tie order (newest first) under sort=service asc/desc; removing the pre-sort at src/pages/deploys.js:44 leaves tests green
Task 2: minor (deferred): no test for "No deploys" (all environments, empty snapshot) or the ?env= empty value
Task 2: minor (deferred): startedAt localeCompare assumes uniform UTC ISO strings (true of the snapshot format today)
Task 2: minor (deferred): malformed/missing startedAt gives NaN in the comparator (order undefined for that row); snapshot contract guarantees ISO strings
Task 3: minor (deferred): no test that the Deploys nav link is not aria-current on other pages (existing nav logic covers it)

Final-review fix wave findings and fix note:
# Final-review fix wave (Minors the user chose to fix now)

Branch base: bd8ca16. Head before the wave: cb13716.

1. [Minor] test/pages/deploys.test.js: no test pins that deploys sharing a service stay newest first under `sort=service` (both `asc` and `desc`). The pre-sort in src/pages/deploys.js (rows sorted newest first before `dataTable`'s stable sort) exists for exactly this; deleting it leaves every test green.
2. [Minor] test/pages/deploys.test.js: no test for the empty state with All environments (`renderDeploys({ generatedAt, deploys: [] }, {})` should show `<p class="ui-empty__title">No deploys</p>` and no `<table`), nor for `?env=` (`{ env: '' }`) being treated as all environments (the "All environments" option selected, rows from both environments listed).
3. [Minor] src/pages/deploys.js: a missing or malformed `startedAt` makes `Date.parse` return NaN in both the pre-sort and the Started column `value`, so that row's position is undefined. Make it deterministic: introduce one small helper used in both places that maps an unparseable `startedAt` to the oldest possible time (e.g. `const startedTime = (d) => Date.parse(d.startedAt) || 0;` — note `|| 0` also maps NaN to 0), so such rows sort as oldest. Add a test with one deploy whose `startedAt` is `'not-a-date'` asserting it lists last by default and first under `sort=startedAt&dir=asc`. The cell still displays the raw string.
4. [Minor] test/server.test.js: no test that the Deploys nav link is not marked current on other pages. Add one: `handle('/services')` body contains `<a href="/deploys">Deploys</a>` (no `aria-current`).

## Fix note
1. Added a test with three same-service deploys (plus one other service) asserting newest-first under sort=service asc and desc. Test only; the pre-sort already existed.
2. Added tests for the empty state with all environments (No deploys title, no table) and for env="" (All environments selected, rows from both environments).
3. Test written first and failed (RED): "sorts an unparseable Started as the oldest" -> AssertionError at assert.ok(ascending(order(newestFirst, [new, old, broken]))); node --test test/pages/deploys.test.js gave "pass 16 / fail 1". Then added startedTime = (d) => Date.parse(d.startedAt) || 0 in src/pages/deploys.js, used by both the pre-sort and the Started column value. The cell still shows the raw string.
4. Added a server test: /services body contains <a href="/deploys">Deploys</a> and no aria-current on Deploys.

Commands run:
- node --test test/pages/deploys.test.js test/server.test.js -> tests 24, pass 24, fail 0
- npm test -> tests 40, pass 40, fail 0
Commits: 9857294 (findings 1-3), a1fd9ff (finding 4).

Final reviewer rulings (behaviours set aside, each ruled 'stands'):
Final: ruling: valid JSON without a deploys array throws (unhandled) — stands: same exposure as services pages, pre-existing; truncated writes fail JSON.parse and reach the 503
Final: ruling: durations over an hour show as "75m 0s" — stands: spec asks for minutes and seconds
Final: ruling: "running" keyed on null finishedAt — stands: spec defines null finishedAt as in progress
Final: ruling: filter needs JavaScript (no submit button) — stands: template component design, same as Services
Final: ruling: raw ISO timestamps shown — stands: spec asks for no formatting; existing pages do the same
Final: ruling: no README update — stands: README lists no pages

Tier skips: none (every task ran its per-task Codex gate).
