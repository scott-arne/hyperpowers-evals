# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** A read-only `/deploys` page listing the pipeline's recent deploys, filterable by environment and sortable by service or start time, so whoever is on call can spot a failed or rolled-back deploy.
	8	
	9	**Architecture:** One new page module, `src/pages/deploys.js`, renders the page from the `deploys` snapshot using the vendored template components (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). `src/server.js` gets a route entry and `src/layout.js` a nav item; the existing route loop already gives the 503 page. One template bug blocks the spec and is fixed first: `filterBar` keeps only the first `keep` value, so the filter would drop `dir`.
	10	
	11	**Tech Stack:** Node 20+ ES modules, no dependencies, `node:test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No dependencies; Node 20 or later (`package.json` `engines`).
	16	- Tests run with `npm test` (`node --test`); test files live under `test/` mirroring `src/`.
	17	- Route `/deploys`; nav label "Deploys", placed after "Services".
	18	- Status values: `succeeded`, `failed`, `rolled-back`, `in-progress`. Chip tones: succeeded → `ok` (green), failed → `bad` (red), rolled-back → `warn` (amber), in-progress → `info` (blue).
	19	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	20	- Environment options: "All environments" (default), "production", "staging".
	21	- Duration copy: `"<m>m <s>s"` such as `"4m 12s"`; in-progress shows `"running"`.
	22	- Empty copy: `"No deploys in <env>"`, e.g. `"No deploys in staging"`.
	23	- 503 copy is the existing "Snapshot unavailable, try again in a minute." from `src/server.js`.
	24	- `src/ui/` is vendored: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
	25	- **Merge-expected files:** none
	26	
	27	## Decisions this plan makes (the spec leaves them open)
	28	
	29	1. **Default sort:** `sort=startedAt`, `dir=desc` (newest first).
	30	2. **Default direction per column** when `dir` is missing or unknown: `startedAt` → `desc`, `service` → `asc`.
	31	3. **Query values:** `sort` is `service` or `startedAt`; `dir` is `asc` or `desc`; `env` is `production` or `staging`. Anything else, including empty, means the default. The "All environments" option has value `""`.
	32	4. **Sort links** are absolute, built with `URLSearchParams` in the order `env`, `sort`, `dir`, and omit `env` when it is "all": `/deploys?env=staging&sort=service&dir=asc`, `/deploys?sort=startedAt&dir=asc`.
	33	5. **Duration under a minute** shows `"0m 45s"`; an hour or more stays in minutes, `"72m 5s"`. Seconds are floored.
	34	6. **Started** shows the raw `startedAt` string, as the Services page shows `deployedAt`.
	35	7. **filterBar fix:** drop the `.slice(0, 1)` in `src/ui/filter-bar.js` so every non-empty `keep` value becomes a hidden input. This is a one-line fix to a vendored file and matches its own doc comment.
	36	
	37	## Review Focus
	38	
	39	1. **Filter after a sort keeps both `sort` and `dir`.** Choosing "staging" after sorting Service descending should keep Service descending. The template's `filterBar` drops `dir` today. Pinned in Task 1 (`filterBar keeps every non-empty kept value`) and Task 2 (`filter form carries sort and dir`).
	40	2. **Sort header links keep the filter.** Clicking "Service" while filtered to staging should stay on staging. Pinned in Task 2 (`sort links keep the environment filter`).
	41	3. **A finished deploy with `finishedAt` missing or null** (bad pipeline data) should not print `"NaNm NaNs"`. Expected: the Duration cell shows `"—"`. Pinned in Task 2 (`duration shows a dash when a finished deploy has no finishedAt`).
	42	4. **An empty snapshot with "All environments"** should not say "No deploys in all". Expected: `"No deploys"`. Pinned in Task 2 (`says no deploys when the snapshot is empty`).
	43	5. **Pipeline-supplied text is escaped.** A service or author containing `<` must render as text. Pinned in Task 2 (`escapes service and author`).
	44	
	45	## Grounding
	46	
	47	- Page module shape (exported `renderX(snapshot, query)` returning an HTML string; header with `Snapshot ${generatedAt}`): `src/pages/overview.js:1-24`.
	48	- Query whitelisting with fallback: `src/pages/services.js:3-7`. Do not copy the rest of `services.js`; it predates the component library and hand-rolls its table and escaping.
	49	- Components and their contracts: `src/ui/table.js:3-44` (`dataTable`, `sortHref`, `empty`), `src/ui/filter-bar.js:3-22`, `src/ui/select.js:3-21`, `src/ui/chip.js:5-15`, `src/ui/empty-state.js:3-12`, `src/ui/page-header.js:3-14`.
	50	- Routing and 503 handling: `src/server.js:14-39`. Nav: `src/layout.js:3-6`.
	51	- Naming: camelCase functions, kebab-case files, named exports (`src/ui/index.js:3-10`).
	52	- Error handling: none in page modules; the server catches snapshot read failures (`src/server.js:27-37`).
	53	- Test shape: `test/pages/services.test.js:1-37` (inline snapshot fixture, `assert.match` on HTML, `indexOf` comparisons for order); server tests `test/server.test.js:1-23`; component tests `test/ui/select.test.js:20-25`.
	54	
	55	---
	56	
	57	### Task 1: filterBar keeps every kept value
	58	
	59	**Risk tier:** low — one-line mechanical fix in a component, plus its test
	60	
	61	**Depends on:** none
	62	
	63	**Files:**
	64	- Modify: `src/ui/filter-bar.js:16-20`
	65	- Test: `test/ui/select.test.js`
	66	
	67	**Interfaces:**
	68	- Produces: `filterBar({ action, fields, keep })` emits one `<input type="hidden">` per `keep` entry whose value is neither `undefined` nor `''`, in `keep`'s key order.
	69	
	70	**Mirror:** `test/ui/select.test.js:20-25`
	71	
	72	- [ ] **Step 1: Write the failing test** in `test/ui/select.test.js`:
	73	
	74	```js
	75	test('filterBar keeps every non-empty kept value', () => {
	76	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'desc', env: undefined } });
	77	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc"><\/form>$/);
	78	  assert.doesNotMatch(html, /name="env"/);
	79	});
	80	```
	81	
	82	- [ ] **Step 2: Run it and see it fail**
	83	
	84	Run: `node --test test/ui/select.test.js`
	85	Expected: the new test fails (no `dir` input); the existing two pass.
	86	
	87	- [ ] **Step 3: Delete the `.slice(0, 1)` line** in `src/ui/filter-bar.js`. Nothing else changes.
	88	
	89	- [ ] **Step 4: Run the full suite**
	90	
	91	Run: `npm test`
	92	Expected: all tests pass, `fail 0`.
	93	
	94	- [ ] **Step 5: Commit**
	95	
	96	```bash
	97	git add src/ui/filter-bar.js test/ui/select.test.js
	98	git commit -m "Fix filterBar dropping all but the first kept value"
	99	```
	100	
	101	### Task 2: Deploys page renderer
	102	
	103	**Risk tier:** standard — new page module with query handling
	104	
	105	**Depends on:** Task 1
	106	
	107	**Files:**
	108	- Create: `src/pages/deploys.js`
	109	- Test: `test/pages/deploys.test.js`
	110	
	111	**Interfaces:**
	112	- Consumes: from `../ui/index.js`: `pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`, `esc`. Task 1's `filterBar` contract (all non-empty `keep` values become hidden inputs).
	113	- Produces:
	114	  - `renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query: Record<string,string>): string`
	115	  - `formatDuration(deploy: Deploy): string`, exported for tests.
	116	
	117	**Mirror:** `src/pages/overview.js:1-24` for module shape; `test/pages/services.test.js` for test shape.
	118	
	119	Invariants for `renderDeploys`:
	120	- Resolve `env`, `sort`, `dir` from `query` per Decisions 1–3.
	121	- Header: `pageHeader({ title: 'Deploys', subtitle: \`Snapshot ${generatedAt}\` })`.
	122	- Filter: `filterBar({ action: '/deploys', fields: [selectField({ name: 'env', label: 'Environment', options, value })], keep: { sort, dir } })`, with options `[{value:'',label:'All environments'},{value:'production',label:'production'},{value:'staging',label:'staging'}]` and `value` `''` for all. `keep` always carries the resolved `sort` and `dir`.
	123	- Table: `dataTable` with columns keyed `service`, `version`, `environment`, `status`, `startedAt`, `duration`, `author` and labels from Global Constraints. Only `service` and `startedAt` are `sortable`. `status` renders `statusChip(status, tone)`; `duration` renders `esc(formatDuration(row))`. Pass `sort: { key: sort, dir }` and a `sortHref` per Decision 4.
	124	- Empty: pass `empty: emptyState({ title })` where title is `No deploys in ${env}`, or `No deploys` when env is all.
	125	
	126	`formatDuration(deploy)`: `"running"` when `status === 'in-progress'`; `"—"` when `finishedAt` or `startedAt` does not parse to a time; otherwise floor of `(Date.parse(finishedAt) - Date.parse(startedAt)) / 1000` seconds as `` `${Math.floor(s / 60)}m ${s % 60}s` ``.
	127	
	128	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`. Fixture:
	129	
	130	```js
	131	const snapshot = {
	132	  generatedAt: '2026-10-01T09:30:00Z',
	133	  deploys: [
	134	    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
	135	    { id: 'd-2', service: 'api-gateway', version: '3.14.2', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
	136	    { id: 'd-1', service: 'billing', version: '2.9.0', environment: 'production', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:49:12Z', author: 'sam' },
	137	    { id: 'd-0', service: 'notifications', version: '0.9.4', environment: 'staging', status: 'succeeded', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:05:45Z', author: 'dana' },
	138	  ],
	139	};
	140	const pos = (html, text) => html.indexOf(`<td>${text}</td>`);
	141	```
	142	
	143	Tests and their assertions:
	144	
	145	- `renders the header with the snapshot time`: matches `/<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/`.
	146	- `renders the columns in order`: header labels appear in order Service, Version, Environment, Status, Started, Duration, Author (`indexOf` comparisons on each label).
	147	- `lists newest first by default`: `pos(html,'search') < pos(html,'api-gateway') < pos(html,'billing') < pos(html,'notifications')`; matches `/<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/`.
	148	- `sorts by started ascending`: `{ sort: 'startedAt', dir: 'asc' }` → `notifications` before `billing` before `api-gateway` before `search`.
	149	- `sorts by service both ways`: `{ sort: 'service', dir: 'asc' }` → `api-gateway` < `billing` < `notifications` < `search`; `{ sort: 'service', dir: 'desc' }` → the reverse.
	150	- `sort links keep the environment filter`: `{ env: 'staging', sort: 'service', dir: 'asc' }` matches `/href="\/deploys\?env=staging&amp;sort=service&amp;dir=desc"/` and `/href="\/deploys\?env=staging&amp;sort=startedAt&amp;dir=asc"/`.
	151	- `filter form carries sort and dir`: `{ sort: 'service', dir: 'desc' }` matches `/<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/` and `/<form class="ui-filter-bar" method="get" action="\/deploys">/`.
	152	- `filters by environment`: `{ env: 'production' }` matches `/<option value="production" selected>production<\/option>/`, contains `<td>api-gateway</td>` and `<td>billing</td>`, does not contain `<td>search</td>`.
	153	- `defaults to all environments`: `{}` matches `/<option value="" selected>All environments<\/option>/` and contains all four services.
	154	- `colors each status`: matches `ui-chip--info">in-progress<`, `ui-chip--warn">rolled-back<`, `ui-chip--bad">failed<`, `ui-chip--ok">succeeded<`.
	155	- `formats durations`: `formatDuration(snapshot.deploys[2]) === '4m 12s'`, `[1] === '21m 40s'`, `[3] === '0m 45s'`, `[0] === 'running'`; a deploy started `T08:00:00Z` finished `T09:12:05Z` → `'72m 5s'`.
	156	- `duration shows a dash when a finished deploy has no finishedAt`: `formatDuration({ status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: null }) === '—'`.
	157	- `says which environment has no deploys`: snapshot with only production deploys, `{ env: 'staging' }` → matches `/No deploys in staging/`, does not match `/<table/`.
	158	- `says no deploys when the snapshot is empty`: `deploys: []`, `{}` → matches `/<p class="ui-empty__title">No deploys<\/p>/`.
	159	- `falls back to defaults for unknown query values`: `{ env: 'moon', sort: 'author', dir: 'sideways' }` → output identical to `renderDeploys(snapshot, {})`. And `{ sort: 'service', dir: 'sideways' }` → identical to `{ sort: 'service', dir: 'asc' }`.
	160	- `escapes service and author`: a deploy with `service: '<b>x</b>'`, `author: 'a&b'` → contains `&lt;b&gt;x&lt;/b&gt;` and `a&amp;b`, does not contain `<b>x</b>`.
	161	
	162	- [ ] **Step 2: Run them and see them fail**
	163	
	164	Run: `node --test test/pages/deploys.test.js`
	165	Expected: fails with `Cannot find module` for `src/pages/deploys.js`.
	166	
	167	- [ ] **Step 3: Implement `renderDeploys` and `formatDuration` in `src/pages/deploys.js`** per the invariants above. Start the file with a one-line comment naming the query parameters, as `src/pages/services.js:1-2` does.
	168	
	169	- [ ] **Step 4: Run the full suite**
	170	
	171	Run: `npm test`
	172	Expected: all tests pass, `fail 0`.
	173	
	174	- [ ] **Step 5: Commit**
	175	
	176	```bash
	177	git add src/pages/deploys.js test/pages/deploys.test.js
	178	git commit -m "Add the Deploys page renderer"
	179	```
	180	
	181	### Task 3: Route and nav
	182	
	183	**Risk tier:** standard — wires the page into the server and layout
	184	
	185	**Depends on:** Task 2
	186	
	187	**Files:**
	188	- Modify: `src/server.js:7-17`
	189	- Modify: `src/layout.js:3-6`
	190	- Test: `test/server.test.js`
	191	
	192	**Interfaces:**
	193	- Consumes: `renderDeploys` from `src/pages/deploys.js` (Task 2).
	194	- Produces: `ROUTES['/deploys'] = { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`; `NAV` gains `{ href: '/deploys', label: 'Deploys' }` after Services.
	195	
	196	**Mirror:** `test/server.test.js:6-19`
	197	
	198	- [ ] **Step 1: Write the failing tests** in `test/server.test.js`:
	199	
	200	- `renders the deploys page inside the layout`: `handle('/deploys?env=production')` → status 200; body matches `/<title>Deploys · Harbor<\/title>/`, `/aria-current="page">Deploys</`, `/<td>notifications<\/td>/` (from `data/deploys.json`), and does not match `/<td>search<\/td>/` (staging only).
	201	- `lists Deploys after Services in the nav`: body of `handle('/')` has `href="/services"` before `href="/deploys"`.
	202	- `answers 503 for deploys when the snapshot cannot be read`: `handle('/deploys', { dataDir: <no-such-dir> })` → status 503, body matches `/Snapshot unavailable/` and `/<h1>Deploys<\/h1>/`.
	203	
	204	- [ ] **Step 2: Run them and see them fail**
	205	
	206	Run: `node --test test/server.test.js`
	207	Expected: the three new tests fail (404 / missing nav link); existing tests pass.
	208	
	209	- [ ] **Step 3: Add the route entry and import in `src/server.js`, and the nav item in `src/layout.js`.**
	210	
	211	- [ ] **Step 4: Run the full suite, then check the page by hand**
	212	
	213	Run: `npm test` → `fail 0`.
	214	Run: `node -e "import('./src/server.js').then(async m => { const r = await m.handle('/deploys?env=staging&sort=service&dir=desc'); console.log(r.status); console.log(r.body) })"` → `200`, staging rows only, Service descending, both hidden inputs in the form.
	215	
	216	- [ ] **Step 5: Commit**
	217	
	218	```bash
	219	git add src/server.js src/layout.js test/server.test.js
	220	git commit -m "Add the Deploys page route and nav link"
	221	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/home/.cache/hyperpowers/codex-review/50b85b3b2d6a2cd2e4a12f42fab00f0efcc77cdc/run-23P3eTVm/adjudications.md

	1	# Adjudications for the plan gate
	2	
	3	No spec-gate round ledger exists: the spec was written and approved by the user before this session (Status: Approved).
	4	
	5	## Risk Tier Rubric (check each task's declared tier against it)
	6	
	7	- **high** — touches approval-authority code (verdict-normalize,
	8	  gate-round, ungated-ledger, or any script whose output other machinery
	9	  trusts), concurrency/locking, security surfaces, destructive git
	10	  operations, or durable-record writers.
	11	- **standard** — multi-file integration, new scripts, skill text that
	12	  changes a behaviour rule, anything not clearly low or high. The default.
	13	- **low** — documentation; skill prose that changes no behaviour rule;
	14	  test-only changes; mechanical edits (renames, moves, reference and typo
	15	  fixes).
	16	
	17	## Repository facts
	18	The repo is at the working directory; read src/ and test/ to verify Grounding citations. src/ui/filter-bar.js line 18 has `.slice(0, 1)`, which drops all kept values after the first.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
