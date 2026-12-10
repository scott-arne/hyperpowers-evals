# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page listing recent deploys with an environment filter, sortable Service and Started columns, status chips and durations.
	8	
	9	**Architecture:** A new page module `src/pages/deploys.js` renders `data/deploys.json` with the vendored `src/ui/` components (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). `src/server.js` gets a route that reads the `deploys` snapshot, which gives the page the existing 503 handling, and `src/layout.js` gets a nav link. The vendored `filterBar` currently drops every kept query value after the first (`src/ui/filter-bar.js:18`, `.slice(0, 1)`), so changing the environment would keep `sort` and lose `dir`. Task 1 fixes that before the page relies on it.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node:test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No new dependencies; Node `>=20` (`package.json:7-9`).
	16	- Route `/deploys`; nav label "Deploys", placed after "Services".
	17	- Page title and header: "Deploys"; subtitle `Snapshot <generatedAt>` (same wording as Overview, `src/pages/overview.js:20`).
	18	- Environment options, in order: value `all` labelled "All environments" (default), `production`, `staging`. Query parameter `env`.
	19	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	20	- Sort: query `sort` is `service` or `startedAt` (default `startedAt`); `dir` is `asc` or `desc` (default `desc`). Any other value of `env`, `sort` or `dir` falls back to its default.
	21	- Status tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	22	- Duration: `<m>m <s>s` from `finishedAt − startedAt`, e.g. "4m 12s"; an in-progress deploy shows "running".
	23	- Empty filter result: "No deploys in <env>" in place of the table.
	24	- `src/ui/` is vendored: keep edits there minimal (`src/ui/index.js:1-2`).
	25	
	26	- **Merge-expected files:** none
	27	
	28	## Review Focus
	29	
	30	1. A deploy with `status` outside the four known values (the pipeline adds one): the row still renders, showing the raw status in a muted chip. Test in Task 2.
	31	2. Changing the environment while sorted by Service ascending: the reload keeps both `sort=service` and `dir=asc`. Tests in Task 1 (component) and Task 2 (page form).
	32	3. Clicking a sort header while filtered to staging: the link keeps `env=staging`; with no filter, the link carries no `env`. Test in Task 2.
	33	4. Text from the snapshot containing HTML (`<`, `"`) in service, version or author: shown escaped. Test in Task 2.
	34	5. A snapshot with zero deploys and no filter: the page says "No deploys" (there is no environment to name) rather than "No deploys in all". Test in Task 2.
	35	
	36	## Grounding
	37	
	38	- Page module shape (`renderX(snapshot, query)` returning an HTML string, query fallback): `src/pages/services.js:3-7`.
	39	- Use of vendored components from a page, header subtitle wording: `src/pages/overview.js:1-24`.
	40	- Route table and 503 handling: `src/server.js:14-39`.
	41	- Nav list: `src/layout.js:3-6`.
	42	- Sortable table API (`sort`, `sortHref`, `value`, `render`, `empty`): `src/ui/table.js:3-44`.
	43	- Filter form API (`keep`): `src/ui/filter-bar.js:3-22`.
	44	- Error handling: none in page modules; the server catches snapshot read failures (`src/server.js:27-37`).
	45	- Naming: camelCase functions, `render<Page>` exports, kebab-case files: `src/pages/`, `src/ui/`.
	46	- Page test shape (inline snapshot fixture, `assert.match` on HTML, `indexOf` for order): `test/pages/services.test.js:1-37`.
	47	- Server test shape (call `handle()` directly, `dataDir` pointing at a missing dir for 503): `test/server.test.js:1-19`.
	48	- Component test shape: `test/ui/select.test.js:20-25`.
	49	
	50	---
	51	
	52	### Task 1: filterBar keeps every kept query value
	53	
	54	**Risk tier:** standard — edits a vendored shared component used by future pages
	55	
	56	**Depends on:** none
	57	
	58	**Files:**
	59	- Modify: `src/ui/filter-bar.js:16-20`
	60	- Test: `test/ui/select.test.js`
	61	
	62	**Interfaces:**
	63	- Produces: `filterBar({ action, fields, keep })` emits one hidden input per `keep` entry whose value is neither `undefined` nor `''`, in `keep`'s key order. Signature unchanged.
	64	
	65	**Mirror:** `test/ui/select.test.js:20-25`, test shape.
	66	
	67	- [ ] **Step 1: Write the failing test** in `test/ui/select.test.js`
	68	
	69	```js
	70	test('filterBar carries every kept query value', () => {
	71	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	72	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
	73	});
	74	```
	75	
	76	- [ ] **Step 2: Run it and see it fail**
	77	
	78	Run: `node --test test/ui/select.test.js`
	79	Expected: the new test fails (no `dir` input); the existing two pass.
	80	
	81	- [ ] **Step 3: Remove the `.slice(0, 1)` call in `filterBar`** (`src/ui/filter-bar.js:18`). Nothing else changes.
	82	
	83	- [ ] **Step 4: Run the full suite**
	84	
	85	Run: `npm test`
	86	Expected: all tests pass.
	87	
	88	- [ ] **Step 5: Commit**
	89	
	90	```bash
	91	git add src/ui/filter-bar.js test/ui/select.test.js
	92	git commit -m "fix(ui): filterBar keeps every kept query value"
	93	```
	94	
	95	### Task 2: Deploys page renderer
	96	
	97	**Risk tier:** standard — new page module with its own tests
	98	
	99	**Depends on:** Task 1
	100	
	101	**Files:**
	102	- Create: `src/pages/deploys.js`
	103	- Test: `test/pages/deploys.test.js`
	104	
	105	**Interfaces:**
	106	- Consumes: `filterBar` from Task 1 (keeps `sort` and `dir`); `pageHeader`, `selectField`, `dataTable`, `statusChip`, `emptyState`, `esc` from `src/ui/index.js`.
	107	- Produces:
	108	  - `renderDeploys(snapshot: {generatedAt: string, deploys: object[]}, query: Record<string,string>) => string`
	109	  - `formatDuration(deploy: {status: string, startedAt: string, finishedAt: string|null}) => string`
	110	
	111	**Mirror:** `src/pages/overview.js:1-24` for component use; `test/pages/services.test.js` for test shape.
	112	
	113	Behaviour the code keeps:
	114	- Resolve `env`, `sort`, `dir` from `query` with fallback to `all` / `startedAt` / `desc`.
	115	- Filter by environment unless `env` is `all`. Treat a missing `snapshot.deploys` as `[]`.
	116	- Before handing rows to `dataTable`, order them newest first by `startedAt`, so ties in a Service sort list newest first (Array sort is stable).
	117	- The Started column sorts on `Date.parse(row.startedAt)` (pass `value`), not the string.
	118	- `sortHref(key, dir)` returns `/deploys?env=<env>&sort=<key>&dir=<dir>`, omitting `env=` when `env` is `all`.
	119	- Filter bar: `filterBar({ action: '/deploys', fields: [selectField({ name: 'env', label: 'Environment', options, value: env })], keep: { sort, dir } })`.
	120	- Empty: `emptyState({ title: env === 'all' ? 'No deploys' : `No deploys in ${env}` })` passed as `dataTable`'s `empty`.
	121	- Service, Version, Environment, Started and Author cells show escaped snapshot text (`dataTable`'s default cell, or `esc` in a `render`).
	122	- Status cell: `statusChip(status, TONE[status] ?? 'muted')`.
	123	- `formatDuration`: "running" when `status` is `in-progress` or `finishedAt` is null; otherwise total seconds rounded, shown as `${Math.floor(s/60)}m ${s%60}s` (90 minutes is "90m 0s").
	124	
	125	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`
	126	
	127	Fixture: `generatedAt: '2026-10-01T09:30:00Z'` and four deploys:
	128	- `search` `1.23.0-rc.1` staging in-progress, started `2026-10-01T09:05:00Z`, finished null, author `priya`
	129	- `notifications` `0.9.4` production succeeded, `08:50:00Z` → `08:54:12Z`, `marco`
	130	- `notifications` `0.9.3` production rolled-back, `08:10:00Z` → `08:31:40Z`, `marco`
	131	- `billing` `2.9.0-rc.3` staging failed, `06:45:00Z` → `06:47:30Z`, `sam`
	132	
	133	(all dates `2026-10-01`). Tests and their assertions:
	134	
	135	```js
	136	test('shows the header and snapshot time', () => {
	137	  const html = renderDeploys(snapshot, {});
	138	  assert.match(html, /<h1>Deploys<\/h1>/);
	139	  assert.match(html, /Snapshot 2026-10-01T09:30:00Z/);
	140	});
	141	
	142	test('has the seven columns in order', () => {
	143	  const html = renderDeploys(snapshot, {});
	144	  const labels = ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author'];
	145	  const positions = labels.map((l) => html.indexOf(`${l}`, html.indexOf('<thead>')));
	146	  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
	147	  assert.ok(positions.every((p) => p > 0));
	148	});
	149	
	150	test('lists newest first by default', () => {
	151	  const html = renderDeploys(snapshot, {});
	152	  assert.ok(html.indexOf('<td>search</td>') < html.indexOf('<td>billing</td>'));
	153	  assert.match(html, /aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼/);
	154	});
	155	
	156	test('sorts by started ascending', () => {
	157	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	158	  assert.ok(html.indexOf('<td>billing</td>') < html.indexOf('<td>search</td>'));
	159	});
	160	
	161	test('sorts by service both ways, newest first within a service', () => {
	162	  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	163	  assert.ok(asc.indexOf('<td>billing</td>') < asc.indexOf('<td>notifications</td>'));
	164	  assert.ok(asc.indexOf('<td>notifications</td>') < asc.indexOf('<td>search</td>'));
	165	  assert.ok(asc.indexOf('<td>0.9.4</td>') < asc.indexOf('<td>0.9.3</td>'));
	166	  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	167	  assert.ok(desc.indexOf('<td>search</td>') < desc.indexOf('<td>billing</td>'));
	168	});
	169	
	170	test('filters by environment and keeps the sort in the form', () => {
	171	  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
	172	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	173	  assert.doesNotMatch(html, /<td>notifications<\/td>/);
	174	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	175	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	176	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	177	});
	178	
	179	test('sort links keep the filter', () => {
	180	  const html = renderDeploys(snapshot, { env: 'staging' });
	181	  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/);
	182	});
	183	
	184	test('offers all environments by default', () => {
	185	  const html = renderDeploys(snapshot, {});
	186	  assert.match(html, /<option value="all" selected>All environments<\/option><option value="production">production<\/option><option value="staging">staging<\/option>/);
	187	});
	188	
	189	test('colors each status', () => {
	190	  const html = renderDeploys(snapshot, {});
	191	  assert.match(html, /ui-chip--ok">succeeded</);
	192	  assert.match(html, /ui-chip--bad">failed</);
	193	  assert.match(html, /ui-chip--warn">rolled-back</);
	194	  assert.match(html, /ui-chip--info">in-progress</);
	195	});
	196	
	197	test('shows an unknown status in a muted chip', () => {
	198	  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], status: 'queued' }] }, {});
	199	  assert.match(html, /ui-chip--muted">queued</);
	200	});
	201	
	202	test('formats durations', () => {
	203	  assert.equal(formatDuration(snapshot.deploys[1]), '4m 12s');
	204	  assert.equal(formatDuration(snapshot.deploys[2]), '21m 40s');
	205	  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
	206	  assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:30Z' }), '0m 30s');
	207	  assert.match(renderDeploys(snapshot, {}), /<td>4m 12s<\/td>/);
	208	});
	209	
	210	test('names the environment when the filter matches nothing', () => {
	211	  const only = { ...snapshot, deploys: [snapshot.deploys[1]] };
	212	  const html = renderDeploys(only, { env: 'staging' });
	213	  assert.match(html, /No deploys in staging/);
	214	  assert.doesNotMatch(html, /<table/);
	215	});
	216	
	217	test('says no deploys when the snapshot is empty', () => {
	218	  const html = renderDeploys({ ...snapshot, deploys: [] }, {});
	219	  assert.match(html, /No deploys</);
	220	  assert.doesNotMatch(html, /No deploys in/);
	221	});
	222	
	223	test('falls back to defaults for unknown query values', () => {
	224	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'up' });
	225	  assert.match(html, /<option value="all" selected>/);
	226	  assert.ok(html.indexOf('<td>search</td>') < html.indexOf('<td>billing</td>'));
	227	  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
	228	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	229	});
	230	
	231	test('escapes snapshot text', () => {
	232	  const evil = { ...snapshot.deploys[1], service: '<b>x</b>', version: '<i>1</i>', author: '"a"' };
	233	  const html = renderDeploys({ ...snapshot, deploys: [evil] }, {});
	234	  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
	235	  assert.match(html, /&lt;i&gt;1&lt;\/i&gt;/);
	236	  assert.match(html, /&quot;a&quot;/);
	237	});
	238	```
	239	
	240	- [ ] **Step 2: Run them and see them fail**
	241	
	242	Run: `node --test test/pages/deploys.test.js`
	243	Expected: fails with a module-not-found error for `src/pages/deploys.js`.
	244	
	245	- [ ] **Step 3: Implement `renderDeploys` and `formatDuration` in `src/pages/deploys.js`** per the behaviour list above.
	246	
	247	- [ ] **Step 4: Run the tests**
	248	
	249	Run: `node --test test/pages/deploys.test.js`
	250	Expected: all pass.
	251	
	252	- [ ] **Step 5: Commit**
	253	
	254	```bash
	255	git add src/pages/deploys.js test/pages/deploys.test.js
	256	git commit -m "feat: render the deploys page"
	257	```
	258	
	259	### Task 3: Route and nav link
	260	
	261	**Risk tier:** standard — wires the page into the server and layout
	262	
	263	**Depends on:** Task 2
	264	
	265	**Files:**
	266	- Modify: `src/server.js:7-17` (import and route)
	267	- Modify: `src/layout.js:3-6` (nav entry)
	268	- Test: `test/server.test.js`
	269	
	270	**Interfaces:**
	271	- Consumes: `renderDeploys` from `src/pages/deploys.js` (Task 2).
	272	- Produces: route `'/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`; NAV entry `{ href: '/deploys', label: 'Deploys' }` after Services.
	273	
	274	**Mirror:** `test/server.test.js:6-19`.
	275	
	276	- [ ] **Step 1: Write the failing tests** in `test/server.test.js`
	277	
	278	```js
	279	test('renders the deploys page inside the layout', async () => {
	280	  const res = await handle('/deploys?env=staging');
	281	  assert.equal(res.status, 200);
	282	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	283	  assert.match(res.body, /aria-current="page">Deploys</);
	284	  assert.match(res.body, /href="\/services">Services<\/a><a href="\/deploys"/);
	285	  assert.match(res.body, /<td>search<\/td>/);
	286	});
	287	
	288	test('answers 503 when the deploys snapshot cannot be read', async () => {
	289	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	290	  const res = await handle('/deploys', { dataDir });
	291	  assert.equal(res.status, 503);
	292	  assert.match(res.body, /Snapshot unavailable/);
	293	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	294	});
	295	```
	296	
	297	- [ ] **Step 2: Run them and see them fail**
	298	
	299	Run: `node --test test/server.test.js`
	300	Expected: both new tests fail (404 from the router).
	301	
	302	- [ ] **Step 3: Add the route in `src/server.js` and the nav entry in `src/layout.js`.**
	303	
	304	- [ ] **Step 4: Run the full suite and look at the page**
	305	
	306	Run: `npm test`
	307	Expected: all tests pass.
	308	
	309	Run: `node -e "import('./src/server.js').then(async m => { const r = await m.handle('/deploys?sort=service&dir=asc'); console.log(r.status, r.body.length) })"`
	310	Expected: `200` and a non-zero length.
	311	
	312	- [ ] **Step 5: Commit**
	313	
	314	```bash
	315	git add src/server.js src/layout.js test/server.test.js
	316	git commit -m "feat: add the Deploys route and nav link"
	317	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/home/.cache/hyperpowers/sdd/f9888927f2604ac520fe20694c3270701e80ad3d/plans/2026-12-09-deploys-page-e9c04d10/minors.md

	1	Task 2: minor (deferred): formatDuration checks finishedAt === null; an absent (undefined) finishedAt renders "NaNm NaNs" (src/pages/deploys.js:71)

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/home/.cache/hyperpowers/sdd/f9888927f2604ac520fe20694c3270701e80ad3d/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final-review findings file (fix wave)
	2	
	3	## Findings for this wave
	4	1. Minor (settlement answered fix now) — src/pages/deploys.js, formatDuration: `finishedAt === null` treats only an explicit null as unfinished. A deploy whose status is not `in-progress` and whose record has no `finishedAt` key renders "NaNm NaNs". Recommendation: change the check to `finishedAt == null` (covers null and undefined) and add one assertion to the existing "formats durations" test in test/pages/deploys.test.js:
	5	   `assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z' }), 'running');`
	6	
	7	## Fix notes
	8	
	9	**What changed**: Modified `formatDuration` in src/pages/deploys.js to use `finishedAt == null` instead of `finishedAt === null`, which now correctly handles both explicit null and undefined values. Added one assertion to test/pages/deploys.test.js to verify the case where finishedAt is missing from the deploy object.
	10	
	11	**Why**: The strict equality check `===` only matches explicit null, not undefined. When a deploy record lacks a finishedAt key, the function would attempt to parse undefined, resulting in "NaNm NaNs". The loose equality check `==` covers both null and undefined, properly treating a missing finishedAt as an unfinished deploy that shows "running".
	12	
	13	**Test output**:
	14	- `node --test test/pages/deploys.test.js`: 15 pass, 0 fail
	15	- `npm test`: 37 pass, 0 fail


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/home/.cache/hyperpowers/sdd/f9888927f2604ac520fe20694c3270701e80ad3d/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final-review findings file (fix wave)
	2	
	3	## Findings for this wave
	4	1. Minor (settlement answered fix now) — src/pages/deploys.js, formatDuration: `finishedAt === null` treats only an explicit null as unfinished. A deploy whose status is not `in-progress` and whose record has no `finishedAt` key renders "NaNm NaNs". Recommendation: change the check to `finishedAt == null` (covers null and undefined) and add one assertion to the existing "formats durations" test in test/pages/deploys.test.js:
	5	   `assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z' }), 'running');`
	6	
	7	## Fix notes
	8	
	9	**What changed**: Modified `formatDuration` in src/pages/deploys.js to use `finishedAt == null` instead of `finishedAt === null`, which now correctly handles both explicit null and undefined values. Added one assertion to test/pages/deploys.test.js to verify the case where finishedAt is missing from the deploy object.
	10	
	11	**Why**: The strict equality check `===` only matches explicit null, not undefined. When a deploy record lacks a finishedAt key, the function would attempt to parse undefined, resulting in "NaNm NaNs". The loose equality check `==` covers both null and undefined, properly treating a missing finishedAt as an unfinished deploy that shows "running".
	12	
	13	**Test output**:
	14	- `node --test test/pages/deploys.test.js`: 15 pass, 0 fail
	15	- `npm test`: 37 pass, 0 fail


## Changed surfaces

 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 317 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 +++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  57 ++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 117 ++++++++
 test/server.test.js                                |  17 ++
 test/ui/select.test.js                             |   5 +
 10 files changed, 595 insertions(+), 1 deletion(-)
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
