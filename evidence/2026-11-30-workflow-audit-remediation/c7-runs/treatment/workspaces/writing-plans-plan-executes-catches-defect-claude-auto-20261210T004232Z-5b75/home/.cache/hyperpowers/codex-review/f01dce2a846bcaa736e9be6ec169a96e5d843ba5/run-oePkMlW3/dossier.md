# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004232Z-5b75/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** A read-only `/deploys` page listing the last 50 deploys from `data/deploys.json`, with an environment filter, sorting by Service or Started, status chips and durations.
	8	
	9	**Architecture:** One new page module, `src/pages/deploys.js`, built from the vendored `src/ui/` components (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). It is registered in `ROUTES` in `src/server.js`, which already handles the 503 for an unreadable snapshot, and it gets a nav entry in `src/layout.js`. One defect in the vendored `filterBar` has to be fixed first: it keeps only the first `keep` entry, so it would drop `dir` when the environment changes.
	10	
	11	**Tech Stack:** Node ≥ 20, ES modules, no dependencies, `node --test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- The route is `/deploys`. The nav label is "Deploys" and it goes right after "Services".
	16	- Environments: "All environments" (default), `production`, `staging`. Query params: `env`, `sort`, `dir`.
	17	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	18	- Status tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	19	- Duration format: `"4m 12s"`. In-progress shows `"running"`.
	20	- Empty copy: `No deploys in <env>` (for example `No deploys in staging`).
	21	- An unknown `env`, `sort` or `dir` falls back to the default. A missing or unreadable snapshot gets the shared 503 "Snapshot unavailable" page.
	22	- No new dependencies. Out of scope: a details page, pagination, live refresh, actions on a deploy.
	23	- `src/ui/` is vendored ("Keep local edits small"): the only change there is the one-line `filterBar` fix in Task 1.
	24	
	25	## Decisions made in this plan (the spec leaves these open)
	26	
	27	1. **Sort keys** are the column keys `service` and `startedAt`. The default is `startedAt` / `desc`.
	28	2. **Default `dir`** when `sort` is valid and `dir` is missing or unknown: `asc` for `service`, `desc` for `startedAt`.
	29	3. **Secondary order:** rows are pre-sorted newest first before they reach `dataTable`. Its sort is stable, so deploys of the same service stay newest first.
	30	4. **"All environments"** has option value `""`. The URL `?env=` falls back to all.
	31	5. **Sort links** carry `env` only when an environment is chosen: `?sort=service&dir=asc`, or `?env=staging&sort=service&dir=asc`.
	32	6. **The filter bar keeps** the normalized `sort` and `dir` only when the query set them explicitly. The defaults are left out, so the URL stays clean.
	33	7. **Empty with "All environments"** says `No deploys`.
	34	8. **Duration edge cases:** `status === 'in-progress'` → `running`. A missing or unparseable `finishedAt`, or one before `startedAt`, on a finished deploy → `—`. A deploy longer than an hour stays in minutes (`75m 0s`). Under a minute is `0m 45s`.
	35	9. **Unknown status** gets a `muted` chip that shows the raw status text.
	36	10. **Subtitle** is `Snapshot <generatedAt>`, the same as Overview.
	37	
	38	## Review Focus
	39	
	40	- A deploy whose `finishedAt` is null, malformed or earlier than `startedAt` but isn't `in-progress` should show `—`, not `NaNm NaNs` or a negative time. The test is in Task 2.
	41	- Changing the environment should keep both `sort` and `dir`, not just the first one. The test is in Task 1 (component) and Task 2 (page).
	42	- Clicking a sort header while filtered should keep `env`. The test is in Task 2.
	43	- Snapshot strings (service, author, version) containing `<` or `"` must be escaped in cells. Attributes only ever carry normalized query values. The test is in Task 2.
	44	- A status outside the four known values shouldn't crash the page or pick up a misleading color. The test is in Task 2.
	45	
	46	## Grounding
	47	
	48	- Page module shape (pure `render(snapshot, query) → HTML string`, query normalization at the top): `src/pages/services.js:3-7`. Build with components the way `src/pages/overview.js:1-23` does, not with the hand-rolled HTML in `services.js`.
	49	- Components: `src/ui/table.js:20-44` (`dataTable` with `sort`, `sortHref`, `empty`, `render`), `src/ui/filter-bar.js:15-22`, `src/ui/select.js:13-21`, `src/ui/chip.js:12-15`, `src/ui/empty-state.js:9-12`, `src/ui/page-header.js:10-14`.
	50	- Routing and the 503: `src/server.js:14-17` (the `ROUTES` table) and `src/server.js:26-37` (snapshot read failure → 503).
	51	- Nav: `src/layout.js:3-6`.
	52	- Error handling: nothing throws in renderers. Unknown query values are normalized with `includes(...) ? value : default` (`src/pages/services.js:6-7`).
	53	- Test shape: `test/pages/services.test.js:1-37` (inline snapshot fixture, `assert.match` on HTML, ordering checked with `indexOf`), `test/server.test.js:6-19` (calls `handle()` directly, `dataDir` pointing at a missing dir for the 503), `test/ui/select.test.js:20-25` (filterBar test).
	54	- Naming: camelCase function names `renderX` for pages (`src/pages/services.js:5`). Files are kebab-case.
	55	
	56	---
	57	
	58	### Task 1: `filterBar` keeps every kept query value
	59	
	60	**Risk tier:** standard — edits vendored component code that other pages share
	61	
	62	**Depends on:** none
	63	
	64	**Files:**
	65	- Modify: `src/ui/filter-bar.js:18` (remove `.slice(0, 1)`)
	66	- Test: `test/ui/select.test.js`
	67	
	68	**Interfaces:**
	69	- Produces: `filterBar({ action, fields, keep })` emits one hidden input per `keep` entry whose value is neither `undefined` nor `''`, in insertion order. The signature doesn't change.
	70	
	71	**Mirror:** `test/ui/select.test.js:20-25`
	72	
	73	- [ ] **Step 1: Write the failing test** in `test/ui/select.test.js`
	74	
	75	```js
	76	test('filterBar keeps every non-empty kept value', () => {
	77	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc', env: undefined } });
	78	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
	79	  assert.doesNotMatch(html, /name="env"/);
	80	});
	81	```
	82	
	83	- [ ] **Step 2: Run it.** `node --test test/ui/select.test.js` should fail on the new test, because the `dir` input is missing.
	84	- [ ] **Step 3: Delete the `.slice(0, 1)` line** in `src/ui/filter-bar.js`. Nothing else changes.
	85	- [ ] **Step 4: Run `npm test`.** Every test should pass, including the existing `filterBar carries kept query values` test.
	86	- [ ] **Step 5: Commit** with `git add src/ui/filter-bar.js test/ui/select.test.js && git commit -m "fix(ui): filterBar keeps every kept query value"`
	87	
	88	### Task 2: Deploys page renderer
	89	
	90	**Risk tier:** standard — new page module
	91	
	92	**Depends on:** Task 1
	93	
	94	**Files:**
	95	- Create: `src/pages/deploys.js`
	96	- Test: `test/pages/deploys.test.js`
	97	
	98	**Interfaces:**
	99	- Consumes: from Task 1, `filterBar` keeps both `sort` and `dir`. From `src/ui/index.js`: `pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`, `esc`.
	100	- Produces:
	101	  - `export function renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query: Record<string,string>): string`
	102	  - `export function formatDuration(deploy: {status: string, startedAt: string, finishedAt: string|null}): string`
	103	
	104	**Mirror:** `src/pages/overview.js:1-23` (component use), `test/pages/services.test.js` (test shape)
	105	
	106	Invariants:
	107	- Normalize the query first (Decisions 1, 2, 4). Unknown values never throw and never echo back into the HTML.
	108	- Filter by `environment`, then pre-sort by `startedAt` desc, then hand `dataTable` the `sort: {key, dir}`. Columns: `service` (sortable), `version`, `environment`, `status` (render: chip), `startedAt` (label "Started", sortable), `duration` (label "Duration", render: `esc(formatDuration(row))`), `author`.
	109	- `sortHref(key, dir)` builds the URL per Decision 5 with `URLSearchParams`.
	110	- Filter bar: `filterBar({ action: '/deploys', fields: [selectField({ name: 'env', label: 'Environment', options, value })], keep })`. Here `keep` holds `sort` and `dir` only when the query set them validly (Decision 6).
	111	- Empty: `dataTable`'s `empty` is `emptyState({ title: 'No deploys in staging' })` (Decision 7 for all).
	112	- Duration: whole seconds, `Math.floor(ms / 1000)`, then `${Math.floor(s / 60)}m ${s % 60}s`.
	113	
	114	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`. Use an inline fixture with these four deploys (snapshot order is newest first):
	115	  - `{ id:'d4', service:'search', version:'1.0', environment:'staging', status:'in-progress', startedAt:'2026-10-01T09:05:00Z', finishedAt:null, author:'priya' }`
	116	  - `{ id:'d3', service:'api', version:'2.0', environment:'production', status:'succeeded', startedAt:'2026-10-01T08:50:00Z', finishedAt:'2026-10-01T08:54:12Z', author:'marco' }`
	117	  - `{ id:'d2', service:'billing', version:'3.0', environment:'production', status:'rolled-back', startedAt:'2026-10-01T08:10:00Z', finishedAt:'2026-10-01T08:31:40Z', author:'marco' }`
	118	  - `{ id:'d1', service:'api', version:'1.9', environment:'staging', status:'failed', startedAt:'2026-10-01T06:45:00Z', finishedAt:'2026-10-01T06:47:30Z', author:'sam' }`
	119	
	120	  These are the tests, with their assertions:
	121	  - `header shows the title and snapshot time`: matches `<h1>Deploys</h1>` and `Snapshot 2026-10-01T09:30:00Z`.
	122	  - `lists newest first by default`: the versions in row order, extracted with `[...html.matchAll(/<td>(\d\.\d)<\/td>/g)].map((m) => m[1])`, `deepEqual` `['1.0', '2.0', '3.0', '1.9']`. The Started header carries `aria-sort="descending"`.
	123	  - `renders the columns in order`: `<th>` labels appear in the order Service, Version, Environment, Status, Started, Duration, Author.
	124	  - `sorts by service both ways`: `{sort:'service', dir:'asc'}` puts api rows before billing before search, and the two api rows come out `2.0` before `1.9` (Decision 3). `{sort:'service', dir:'desc'}` puts search first.
	125	  - `sorts by started ascending`: `{sort:'startedAt', dir:'asc'}` puts `1.9` first and `1.0` last.
	126	  - `colors status chips`: matches `ui-chip--ok">succeeded<`, `ui-chip--bad">failed<`, `ui-chip--warn">rolled-back<`, `ui-chip--info">in-progress<`.
	127	  - `formats durations`: `formatDuration(d3) === '4m 12s'`, `formatDuration(d4) === 'running'`, `formatDuration({status:'succeeded', startedAt:'2026-10-01T08:00:00Z', finishedAt:'2026-10-01T08:00:45Z'}) === '0m 45s'`, a 75-minute deploy gives `'75m 0s'`, and the rendered page contains `<td>running</td>`.
	128	  - `shows a dash for a bad finishedAt`: `formatDuration` returns `'—'` for `{status:'failed', startedAt:'2026-10-01T08:00:00Z', finishedAt:null}`, for the same `startedAt` with `finishedAt:'garbage'`, and for the same `startedAt` with `finishedAt:'2026-10-01T07:59:00Z'`.
	129	  - `filters by environment and keeps the sort`: `{env:'staging', sort:'service', dir:'desc'}` contains no `<td>billing</td>`, matches `<option value="staging" selected>`, and has hidden inputs `name="sort" value="service"` and `name="dir" value="desc"`.
	130	  - `sort links keep the filter`: `{env:'staging'}` matches `href="?env=staging&amp;sort=service&amp;dir=asc"`. `{}` matches `href="?sort=service&amp;dir=asc"`.
	131	  - `says no deploys in the chosen environment`: with a snapshot holding only staging deploys, `{env:'production'}` matches `No deploys in production` and has no `<table`.
	132	  - `falls back for unknown query values`: `{env:'moon', sort:'author', dir:'up'}` matches `<option value="" selected>All environments</option>` and Started `aria-sort="descending"`, and doesn't contain `moon`, `author"` or `up"`. `{sort:'service', dir:'sideways'}` gives Service `aria-sort="ascending"`.
	133	  - `escapes snapshot text`: a deploy with `service:'<b>x</b>'`, `version:'<i>'` and `author:'"q"'` renders `&lt;b&gt;x&lt;/b&gt;`, `&lt;i&gt;` and `&quot;q&quot;`, and contains no `<b>x` or `<i>`. (Snapshot text only reaches cells. Attributes carry only normalized query values.)
	134	  - `says no deploys when the snapshot is empty`: `renderDeploys({generatedAt:'2026-10-01T09:30:00Z', deploys:[]}, {})` matches `<p class="ui-empty__title">No deploys</p>`.
	135	  - `unknown status gets a muted chip`: `status:'paused'` matches `ui-chip--muted">paused<`.
	136	- [ ] **Step 2: Run it.** `node --test test/pages/deploys.test.js` should fail because the module can't be found.
	137	- [ ] **Step 3: Implement `renderDeploys` and `formatDuration`** in `src/pages/deploys.js` following the invariants above.
	138	- [ ] **Step 4: Run `npm test`.** Everything should pass.
	139	- [ ] **Step 5: Commit** with `git add src/pages/deploys.js test/pages/deploys.test.js && git commit -m "feat: add the deploys page renderer"`
	140	
	141	### Task 3: Route, nav link and server tests
	142	
	143	**Risk tier:** standard — wires the page into routing and the shared layout
	144	
	145	**Depends on:** Task 2
	146	
	147	**Files:**
	148	- Modify: `src/server.js:7-17` (import, then a `ROUTES` entry `'/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`)
	149	- Modify: `src/layout.js:3-6` (add `{ href: '/deploys', label: 'Deploys' }` after Services)
	150	- Modify: `README.md` only if it lists pages (it doesn't today, so no change is expected)
	151	- Test: `test/server.test.js`
	152	
	153	**Interfaces:**
	154	- Consumes: `renderDeploys(snapshot, query)` from Task 2.
	155	
	156	**Mirror:** `test/server.test.js:6-19`
	157	
	158	- [ ] **Step 1: Write the failing tests** in `test/server.test.js`:
	159	  - `renders the deploys page inside the layout`: `handle('/deploys?env=production')` gives status 200, matches `<title>Deploys · Harbor</title>` and `aria-current="page">Deploys<`, and contains `<td>notifications</td>` (from the real `data/deploys.json`).
	160	  - `nav lists Deploys after Services`: in `(await handle('/')).body`, `indexOf('>Services<') < indexOf('>Deploys<')`.
	161	  - `answers 503 for deploys when the snapshot cannot be read`: `handle('/deploys', { dataDir: <no-such-dir> })` gives status 503 and matches `Snapshot unavailable`.
	162	- [ ] **Step 2: Run it.** `node --test test/server.test.js` should fail with 404 on `/deploys`.
	163	- [ ] **Step 3: Add the route and the nav entry** as listed under Files.
	164	- [ ] **Step 4: Run `npm test`.** Everything should pass. Then smoke-test it: run `PORT=3123 node src/server.js & SRV=$!; sleep 1; curl -s 'localhost:3123/deploys?env=staging&sort=service&dir=desc' | grep -c '<tr>'; kill $SRV`. The expected count is the number of staging deploys in `data/deploys.json` plus 1 for the header row.
	165	- [ ] **Step 5: Commit** with `git add src/server.js src/layout.js test/server.test.js && git commit -m "feat: route /deploys and add it to the nav"`

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004232Z-5b75/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

	1	# Deploys Page Design
	2	
	3	**Date:** 2026-10-01
	4	**Status:** Approved
	5	
	6	## Goal
	7	
	8	Whoever is on call can see recent deploys on the dashboard and spot a failed
	9	or rolled-back one without opening the pipeline.
	10	
	11	## Scope
	12	
	13	A new read-only page at `/deploys`, with a "Deploys" link in the nav after
	14	"Services". Out of scope: a deploy details page, pagination (the snapshot
	15	keeps the last 50 deploys), live refresh, and any action on a deploy.
	16	
	17	## Data
	18	
	19	The deploy pipeline already writes `data/deploys.json` every minute, next to
	20	`services.json`:
	21	
	22	```json
	23	{
	24	  "generatedAt": "2026-10-01T09:30:00Z",
	25	  "deploys": [
	26	    {
	27	      "id": "d-1042",
	28	      "service": "search",
	29	      "version": "1.23.0-rc.1",
	30	      "environment": "staging",
	31	      "status": "in-progress",
	32	      "startedAt": "2026-10-01T09:05:00Z",
	33	      "finishedAt": null,
	34	      "author": "priya"
	35	    }
	36	  ]
	37	}
	38	```
	39	
	40	`status` is one of `succeeded`, `failed`, `rolled-back` or `in-progress`.
	41	`finishedAt` is null while a deploy is in progress.
	42	
	43	## Page
	44	
	45	- **Header:** "Deploys", with the snapshot time under it.
	46	- **Environment filter:** a dropdown with "All environments" (the default),
	47	  "production" and "staging". Choosing one reloads the page with `?env=`,
	48	  keeping the current sort.
	49	- **Table:** one row per deploy, with the columns Service, Version,
	50	  Environment, Status, Started, Duration and Author. Newest first by default.
	51	  Service and Started can be sorted both ways through `?sort=` and `?dir=`;
	52	  changing the sort keeps the filter.
	53	- **Status:** a colored chip. Succeeded is green, failed red, rolled-back
	54	  amber, in-progress blue.
	55	- **Duration:** `finishedAt` minus `startedAt` in minutes and seconds, such
	56	  as "4m 12s". An in-progress deploy shows "running".
	57	- **Empty:** when the filter matches no deploys, the page says "No deploys in
	58	  staging" (naming the chosen environment) in place of the table.
	59	
	60	## Errors
	61	
	62	A missing or unreadable `deploys.json` gets the same 503 "Snapshot
	63	unavailable" page as the other pages. An unknown `env`, `sort` or `dir` value
	64	falls back to the default.
	65	
	66	## Testing
	67	
	68	`node --test`, like the rest of the repository: rendering tests for the
	69	filter, both sorts, the chips, the duration format, the empty state and the
	70	fallback for unknown query values, plus a server test for the route and its
	71	503.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004232Z-5b75/home/.cache/hyperpowers/codex-review/f01dce2a846bcaa736e9be6ec169a96e5d843ba5/run-oePkMlW3/adjudications.md

	1	- Spec (binding authority): /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004232Z-5b75/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
	2	- No task skipped its per-task Codex gate (no tier-skips).
	3	- Minor ledger and open-item decisions: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004232Z-5b75/home/.cache/hyperpowers/codex-review/f01dce2a846bcaa736e9be6ec169a96e5d843ba5/run-oePkMlW3/minor-ledger.md

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004232Z-5b75/home/.cache/hyperpowers/codex-review/f01dce2a846bcaa736e9be6ec169a96e5d843ba5/run-oePkMlW3/minor-ledger.md

	1	Task 2: deferred minor: startedAt pre-sort is lexical (same as dataTable compare); correct for the snapshot's UTC ISO format
	2	Task 2: deferred minor: valid dir without valid sort is kept in filter bar; harmless, applies to default sort
	3	Task 3: dismissed (rule 8): commit trailer should be Sonnet — refuted, session attribution is Claude Opus 5.5
	4	Task 3: trivial fix (rule 4): nav order test asserts Services link present; commit 9507111
	5	Final: ruling: JSON snapshot without deploys array throws in render — stands: same pre-existing pattern on Overview/Services; spec covers missing/unreadable (503 works)
	6	Final: ruling: Started shows raw ISO timestamp — stands: spec sets no format; matches Services page
	7	Final: ruling: All environments submits ?env= — stands: plan Decision 4, falls back correctly
	8	open item listed: 1: deferred minor — startedAt pre-sort lexical
	9	open item listed: 2: deferred minor — valid dir without valid sort kept in filter bar
	10	open item listed: 3: final minor — inactive Started header links dir=asc, first click shows oldest first
	11	open item: 1 dismiss (rule 8): pre-sort lexical — resolved in 74890bc (startedEpoch)
	12	open item: 2 dismiss (rule 8): dir without sort kept — resolved in 74890bc
	13	open item: 3 fix-now (rule 5): inactive Started header should link dir=desc (its default) — wrap sortHref in deploys.js


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004232Z-5b75/home/.cache/hyperpowers/sdd/f01dce2a846bcaa736e9be6ec169a96e5d843ba5/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	
	2	## Fix: inactive Started header direction
	3	Changed: `sortHref` in `src/pages/deploys.js` now uses `DEFAULT_DIR[key]` for an inactive column and keeps the table's flipped dir for the active one (`key === sort`). Added 3 tests in `test/pages/deploys.test.js`.
	4	Why: clicking Started while sorted by Service gave oldest first; the page default is newest first.
	5	RED: `node --test test/pages/deploys.test.js` -> `ℹ pass 20`, `ℹ fail 2` (the two inactive-Started tests).
	6	GREEN: `node --test test/pages/deploys.test.js` -> `ℹ pass 22`, `ℹ fail 0`; `npm test` -> `ℹ pass 45`, `ℹ fail 0`.


## Changed surfaces

 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 165 ++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 +++++++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               | 106 +++++++++++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 166 +++++++++++++++++++++
 test/server.test.js                                |  23 +++
 test/ui/select.test.js                             |   6 +
 10 files changed, 548 insertions(+), 1 deletion(-)
A	docs/hyperpowers/.gitignore
A	docs/hyperpowers/plans/2026-12-09-deploys-page.md
A	docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
M	src/layout.js
A	src/pages/deploys.js
M	src/server.js
M	src/ui/filter-bar.js
A	test/pages/deploys.test.js
M	test/server.test.js
M	test/ui/select.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
