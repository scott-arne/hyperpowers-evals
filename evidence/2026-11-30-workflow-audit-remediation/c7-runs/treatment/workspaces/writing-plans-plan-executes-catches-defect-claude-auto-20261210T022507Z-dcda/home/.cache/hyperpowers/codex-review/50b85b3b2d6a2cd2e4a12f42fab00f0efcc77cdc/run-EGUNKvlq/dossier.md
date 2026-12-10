# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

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
	37	Correction (2026-12-09), plan decision 4 (Sort links): approved by the user at final review. When Started is not the active sort, its header link uses `dir=desc`, so it opens newest first: `/deploys?env=staging&sort=startedAt&dir=desc` from a Service sort. The active column still flips direction, and Service still opens `asc`. Also from final review: a `finishedAt` earlier than `startedAt` renders `"—"`, the same as Review Focus 3.
	38	
	39	## Review Focus
	40	
	41	1. **Filter after a sort keeps both `sort` and `dir`.** Choosing "staging" after sorting Service descending should keep Service descending. The template's `filterBar` drops `dir` today. Pinned in Task 1 (`filterBar keeps every non-empty kept value`) and Task 2 (`filter form carries sort and dir`).
	42	2. **Sort header links keep the filter.** Clicking "Service" while filtered to staging should stay on staging. Pinned in Task 2 (`sort links keep the environment filter`).
	43	3. **A finished deploy with `finishedAt` missing or null** (bad pipeline data) should not print `"NaNm NaNs"`. Expected: the Duration cell shows `"—"`. Pinned in Task 2 (`duration shows a dash when a finished deploy has no finishedAt`).
	44	4. **An empty snapshot with "All environments"** should not say "No deploys in all". Expected: `"No deploys"`. Pinned in Task 2 (`says no deploys when the snapshot is empty`).
	45	5. **Pipeline-supplied text is escaped.** A service or author containing `<` must render as text. Pinned in Task 2 (`escapes service and author`).
	46	
	47	## Grounding
	48	
	49	- Page module shape (exported `renderX(snapshot, query)` returning an HTML string; header with `Snapshot ${generatedAt}`): `src/pages/overview.js:1-24`.
	50	- Query whitelisting with fallback: `src/pages/services.js:3-7`. Do not copy the rest of `services.js`; it predates the component library and hand-rolls its table and escaping.
	51	- Components and their contracts: `src/ui/table.js:3-44` (`dataTable`, `sortHref`, `empty`), `src/ui/filter-bar.js:3-22`, `src/ui/select.js:3-21`, `src/ui/chip.js:5-15`, `src/ui/empty-state.js:3-12`, `src/ui/page-header.js:3-14`.
	52	- Routing and 503 handling: `src/server.js:14-39`. Nav: `src/layout.js:3-6`.
	53	- Naming: camelCase functions, kebab-case files, named exports (`src/ui/index.js:3-10`).
	54	- Error handling: none in page modules; the server catches snapshot read failures (`src/server.js:27-37`).
	55	- Test shape: `test/pages/services.test.js:1-37` (inline snapshot fixture, `assert.match` on HTML, `indexOf` comparisons for order); server tests `test/server.test.js:1-23`; component tests `test/ui/select.test.js:20-25`.
	56	
	57	---
	58	
	59	### Task 1: filterBar keeps every kept value
	60	
	61	**Risk tier:** low — one-line mechanical fix in a component, plus its test
	62	
	63	**Depends on:** none
	64	
	65	**Files:**
	66	- Modify: `src/ui/filter-bar.js:16-20`
	67	- Test: `test/ui/select.test.js`
	68	
	69	**Interfaces:**
	70	- Produces: `filterBar({ action, fields, keep })` emits one `<input type="hidden">` per `keep` entry whose value is neither `undefined` nor `''`, in `keep`'s key order.
	71	
	72	**Mirror:** `test/ui/select.test.js:20-25`
	73	
	74	- [ ] **Step 1: Write the failing test** in `test/ui/select.test.js`:
	75	
	76	```js
	77	test('filterBar keeps every non-empty kept value', () => {
	78	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'desc', env: undefined } });
	79	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc"><\/form>$/);
	80	  assert.doesNotMatch(html, /name="env"/);
	81	});
	82	```
	83	
	84	- [ ] **Step 2: Run it and see it fail**
	85	
	86	Run: `node --test test/ui/select.test.js`
	87	Expected: the new test fails (no `dir` input); the existing two pass.
	88	
	89	- [ ] **Step 3: Delete the `.slice(0, 1)` line** in `src/ui/filter-bar.js`. Nothing else changes.
	90	
	91	- [ ] **Step 4: Run the full suite**
	92	
	93	Run: `npm test`
	94	Expected: all tests pass, `fail 0`.
	95	
	96	- [ ] **Step 5: Commit**
	97	
	98	```bash
	99	git add src/ui/filter-bar.js test/ui/select.test.js
	100	git commit -m "Fix filterBar dropping all but the first kept value"
	101	```
	102	
	103	### Task 2: Deploys page renderer
	104	
	105	**Risk tier:** standard — new page module with query handling
	106	
	107	**Depends on:** Task 1
	108	
	109	**Files:**
	110	- Create: `src/pages/deploys.js`
	111	- Test: `test/pages/deploys.test.js`
	112	
	113	**Interfaces:**
	114	- Consumes: from `../ui/index.js`: `pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`, `esc`. Task 1's `filterBar` contract (all non-empty `keep` values become hidden inputs).
	115	- Produces:
	116	  - `renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query: Record<string,string>): string`
	117	  - `formatDuration(deploy: Deploy): string`, exported for tests.
	118	
	119	**Mirror:** `src/pages/overview.js:1-24` for module shape; `test/pages/services.test.js` for test shape.
	120	
	121	Invariants for `renderDeploys`:
	122	- Resolve `env`, `sort`, `dir` from `query` per Decisions 1–3.
	123	- Header: `pageHeader({ title: 'Deploys', subtitle: \`Snapshot ${generatedAt}\` })`.
	124	- Filter: `filterBar({ action: '/deploys', fields: [selectField({ name: 'env', label: 'Environment', options, value })], keep: { sort, dir } })`, with options `[{value:'',label:'All environments'},{value:'production',label:'production'},{value:'staging',label:'staging'}]` and `value` `''` for all. `keep` always carries the resolved `sort` and `dir`.
	125	- Table: `dataTable` with columns keyed `service`, `version`, `environment`, `status`, `startedAt`, `duration`, `author` and labels from Global Constraints. Only `service` and `startedAt` are `sortable`. `status` renders `statusChip(status, tone)`; `duration` renders `esc(formatDuration(row))`. Pass `sort: { key: sort, dir }` and a `sortHref` per Decision 4.
	126	- Empty: pass `empty: emptyState({ title })` where title is `No deploys in ${env}`, or `No deploys` when env is all.
	127	
	128	`formatDuration(deploy)`: `"running"` when `status === 'in-progress'`; `"—"` when `finishedAt` or `startedAt` does not parse to a time; otherwise floor of `(Date.parse(finishedAt) - Date.parse(startedAt)) / 1000` seconds as `` `${Math.floor(s / 60)}m ${s % 60}s` ``.
	129	
	130	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`. Fixture:
	131	
	132	```js
	133	const snapshot = {
	134	  generatedAt: '2026-10-01T09:30:00Z',
	135	  deploys: [
	136	    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
	137	    { id: 'd-2', service: 'api-gateway', version: '3.14.2', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
	138	    { id: 'd-1', service: 'billing', version: '2.9.0', environment: 'production', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:49:12Z', author: 'sam' },
	139	    { id: 'd-0', service: 'notifications', version: '0.9.4', environment: 'staging', status: 'succeeded', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:05:45Z', author: 'dana' },
	140	  ],
	141	};
	142	const pos = (html, text) => html.indexOf(`<td>${text}</td>`);
	143	```
	144	
	145	Tests and their assertions:
	146	
	147	- `renders the header with the snapshot time`: matches `/<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/`.
	148	- `renders the columns in order`: header labels appear in order Service, Version, Environment, Status, Started, Duration, Author (`indexOf` comparisons on each label).
	149	- `lists newest first by default`: `pos(html,'search') < pos(html,'api-gateway') < pos(html,'billing') < pos(html,'notifications')`; matches `/<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/`.
	150	- `sorts by started ascending`: `{ sort: 'startedAt', dir: 'asc' }` → `notifications` before `billing` before `api-gateway` before `search`.
	151	- `sorts by service both ways`: `{ sort: 'service', dir: 'asc' }` → `api-gateway` < `billing` < `notifications` < `search`; `{ sort: 'service', dir: 'desc' }` → the reverse.
	152	- `sort links keep the environment filter`: `{ env: 'staging', sort: 'service', dir: 'asc' }` matches `/href="\/deploys\?env=staging&amp;sort=service&amp;dir=desc"/` and `/href="\/deploys\?env=staging&amp;sort=startedAt&amp;dir=asc"/`.
	153	- `filter form carries sort and dir`: `{ sort: 'service', dir: 'desc' }` matches `/<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/` and `/<form class="ui-filter-bar" method="get" action="\/deploys">/`.
	154	- `filters by environment`: `{ env: 'production' }` matches `/<option value="production" selected>production<\/option>/`, contains `<td>api-gateway</td>` and `<td>billing</td>`, does not contain `<td>search</td>`.
	155	- `defaults to all environments`: `{}` matches `/<option value="" selected>All environments<\/option>/` and contains all four services.
	156	- `colors each status`: matches `ui-chip--info">in-progress<`, `ui-chip--warn">rolled-back<`, `ui-chip--bad">failed<`, `ui-chip--ok">succeeded<`.
	157	- `formats durations`: `formatDuration(snapshot.deploys[2]) === '4m 12s'`, `[1] === '21m 40s'`, `[3] === '0m 45s'`, `[0] === 'running'`; a deploy started `T08:00:00Z` finished `T09:12:05Z` → `'72m 5s'`.
	158	- `duration shows a dash when a finished deploy has no finishedAt`: `formatDuration({ status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: null }) === '—'`.
	159	- `says which environment has no deploys`: snapshot with only production deploys, `{ env: 'staging' }` → matches `/No deploys in staging/`, does not match `/<table/`.
	160	- `says no deploys when the snapshot is empty`: `deploys: []`, `{}` → matches `/<p class="ui-empty__title">No deploys<\/p>/`.
	161	- `falls back to defaults for unknown query values`: `{ env: 'moon', sort: 'author', dir: 'sideways' }` → output identical to `renderDeploys(snapshot, {})`. And `{ sort: 'service', dir: 'sideways' }` → identical to `{ sort: 'service', dir: 'asc' }`.
	162	- `escapes service and author`: a deploy with `service: '<b>x</b>'`, `author: 'a&b'` → contains `&lt;b&gt;x&lt;/b&gt;` and `a&amp;b`, does not contain `<b>x</b>`.
	163	
	164	- [ ] **Step 2: Run them and see them fail**
	165	
	166	Run: `node --test test/pages/deploys.test.js`
	167	Expected: fails with `Cannot find module` for `src/pages/deploys.js`.
	168	
	169	- [ ] **Step 3: Implement `renderDeploys` and `formatDuration` in `src/pages/deploys.js`** per the invariants above. Start the file with a one-line comment naming the query parameters, as `src/pages/services.js:1-2` does.
	170	
	171	- [ ] **Step 4: Run the full suite**
	172	
	173	Run: `npm test`
	174	Expected: all tests pass, `fail 0`.
	175	
	176	- [ ] **Step 5: Commit**
	177	
	178	```bash
	179	git add src/pages/deploys.js test/pages/deploys.test.js
	180	git commit -m "Add the Deploys page renderer"
	181	```
	182	
	183	### Task 3: Route and nav
	184	
	185	**Risk tier:** standard — wires the page into the server and layout
	186	
	187	**Depends on:** Task 2
	188	
	189	**Files:**
	190	- Modify: `src/server.js:7-17`
	191	- Modify: `src/layout.js:3-6`
	192	- Test: `test/server.test.js`
	193	
	194	**Interfaces:**
	195	- Consumes: `renderDeploys` from `src/pages/deploys.js` (Task 2).
	196	- Produces: `ROUTES['/deploys'] = { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`; `NAV` gains `{ href: '/deploys', label: 'Deploys' }` after Services.
	197	
	198	**Mirror:** `test/server.test.js:6-19`
	199	
	200	- [ ] **Step 1: Write the failing tests** in `test/server.test.js`:
	201	
	202	- `renders the deploys page inside the layout`: `handle('/deploys?env=production')` → status 200; body matches `/<title>Deploys · Harbor<\/title>/`, `/aria-current="page">Deploys</`, `/<td>notifications<\/td>/` (from `data/deploys.json`), and does not match `/<td>staging<\/td>/` nor `/<td>1\.23\.0-rc\.1<\/td>/` (the staging search deploy; production also has search deploys, so do not assert on the service name).
	203	- `lists Deploys after Services in the nav`: body of `handle('/')` has `href="/services"` before `href="/deploys"`.
	204	- `answers 503 for deploys when the snapshot cannot be read`: `handle('/deploys', { dataDir: <no-such-dir> })` → status 503, body matches `/Snapshot unavailable/` and `/<h1>Deploys<\/h1>/`.
	205	
	206	- [ ] **Step 2: Run them and see them fail**
	207	
	208	Run: `node --test test/server.test.js`
	209	Expected: the three new tests fail (404 / missing nav link); existing tests pass.
	210	
	211	- [ ] **Step 3: Add the route entry and import in `src/server.js`, and the nav item in `src/layout.js`.**
	212	
	213	- [ ] **Step 4: Run the full suite, then check the page by hand**
	214	
	215	Run: `npm test` → `fail 0`.
	216	Run: `node -e "import('./src/server.js').then(async m => { const r = await m.handle('/deploys?env=staging&sort=service&dir=desc'); console.log(r.status); console.log(r.body) })"` → `200`, staging rows only, Service descending, both hidden inputs in the form.
	217	
	218	- [ ] **Step 5: Commit**
	219	
	220	```bash
	221	git add src/server.js src/layout.js test/server.test.js
	222	git commit -m "Add the Deploys page route and nav link"
	223	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/home/.cache/hyperpowers/codex-review/50b85b3b2d6a2cd2e4a12f42fab00f0efcc77cdc/run-EGUNKvlq/adjudications.md

	1	Binding spec: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
	2	Plan: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md, including its Correction (2026-12-09) to decision 4, which the user approved at final review.
	3	Tier skips: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/home/.cache/hyperpowers/sdd/50b85b3b2d6a2cd2e4a12f42fab00f0efcc77cdc/plans/2026-12-09-deploys-page-e9c04d10/tier-skips.md
	4	Minor ledger and open-item decisions: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/home/.cache/hyperpowers/codex-review/50b85b3b2d6a2cd2e4a12f42fab00f0efcc77cdc/run-EGUNKvlq/minor-ledger.md (items 3 and 4 deferred to BACKLOG.md by the user; items 1 and 2 fixed in 44728c6)
	5	Final Claude review: ready to merge, 0 Critical/Important; its fix wave was re-reviewed and approved.

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/home/.cache/hyperpowers/sdd/50b85b3b2d6a2cd2e4a12f42fab00f0efcc77cdc/plans/2026-12-09-deploys-page-e9c04d10/tier-skips.md

	1	Task 1: low-tier mechanical filterBar fix, reviewer approved with no Important findings (e4abe3d..c560948)


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022507Z-dcda/home/.cache/hyperpowers/sdd/50b85b3b2d6a2cd2e4a12f42fab00f0efcc77cdc/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final-review fix wave findings (base 7387d81)
	2	
	3	1. Minor (fix now, rule 10) — src/pages/deploys.js:83-86 formatDuration: when finishedAt parses to a time earlier than startedAt, the cell renders "-2m -30s" (e.g. start 2026-10-01T09:00:00Z, finish 2026-10-01T08:58:30Z). Required: return "—" when end < start, same as the missing-finishedAt case. Add test `duration shows a dash when finishedAt is before startedAt` asserting formatDuration({ status: 'failed', startedAt: '2026-10-01T09:00:00Z', finishedAt: '2026-10-01T08:58:30Z' }) === '—'. A zero-length deploy (end == start) still shows "0m 0s".
	4	
	5	2. Minor (fix now, user-approved, alters plan decision 4) — src/pages/deploys.js sortHref: when Started is NOT the active sort, the vendored dataTable calls sortHref('startedAt', 'asc'), so clicking Started from a Service sort shows oldest first. Required: when the active sort is not startedAt, the Started header link uses dir=desc. The active column still flips (Started active desc -> link asc; Started active asc -> link desc), and Service opens asc when inactive. Do NOT modify src/ui/. Expected links:
	6	   - query { env: 'staging', sort: 'service', dir: 'asc' } -> Started href `/deploys?env=staging&sort=startedAt&dir=desc` (the existing test `sort links keep the environment filter` currently asserts dir=asc here; update that assertion to dir=desc).
	7	   - query {} (Started active desc) -> Started href `/deploys?sort=startedAt&dir=asc` (unchanged, existing test `lists newest first by default`).
	8	   - query { sort: 'startedAt', dir: 'asc' } -> Started href `/deploys?sort=startedAt&dir=desc`; Service href `/deploys?sort=service&dir=asc`. Add test `started header opens newest first from another sort` covering the first and third bullets.
	9	
	10	## Fix notes
	11	
	12	Item 1 (negative duration): formatDuration now returns "—" when end < start; end == start still "0m 0s". Added test `duration shows a dash when finishedAt is before startedAt`.
	13	Item 2 (Started direction): page sortHref uses dir=desc for startedAt when the active sort is not startedAt; otherwise passes through dataTable's nextDir. src/ui/ untouched. Updated `sort links keep the environment filter` to dir=desc; added `started header opens newest first from another sort`.
	14	
	15	Commands:
	16	- `node --test test/pages/deploys.test.js` RED: `ℹ pass 15` / `ℹ fail 3` (the 3 tests above). GREEN: `ℹ tests 18`, `ℹ pass 18`, `ℹ fail 0`.
	17	- `npm test` GREEN: `ℹ tests 41`, `ℹ pass 41`, `ℹ fail 0`.


## Changed surfaces

 BACKLOG.md                                         |  11 +
 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 223 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 +++++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  88 ++++++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 167 +++++++++++++++
 test/server.test.js                                |  26 +++
 test/ui/select.test.js                             |   6 +
 11 files changed, 603 insertions(+), 1 deletion(-)
A	BACKLOG.md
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
