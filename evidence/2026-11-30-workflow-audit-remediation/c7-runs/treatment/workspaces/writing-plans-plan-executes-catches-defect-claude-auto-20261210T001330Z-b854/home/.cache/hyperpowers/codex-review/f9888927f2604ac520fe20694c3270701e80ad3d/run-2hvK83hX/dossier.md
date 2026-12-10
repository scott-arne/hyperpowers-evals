# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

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
	121	- Status cell: `statusChip(status, TONE[status] ?? 'muted')`.
	122	- `formatDuration`: "running" when `status` is `in-progress` or `finishedAt` is null; otherwise total seconds rounded, shown as `${Math.floor(s/60)}m ${s%60}s` (90 minutes is "90m 0s").
	123	
	124	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`
	125	
	126	Fixture: `generatedAt: '2026-10-01T09:30:00Z'` and four deploys:
	127	- `search` `1.23.0-rc.1` staging in-progress, started `2026-10-01T09:05:00Z`, finished null, author `priya`
	128	- `notifications` `0.9.4` production succeeded, `08:50:00Z` → `08:54:12Z`, `marco`
	129	- `notifications` `0.9.3` production rolled-back, `08:10:00Z` → `08:31:40Z`, `marco`
	130	- `billing` `2.9.0-rc.3` staging failed, `06:45:00Z` → `06:47:30Z`, `sam`
	131	
	132	(all dates `2026-10-01`). Tests and their assertions:
	133	
	134	```js
	135	test('shows the header and snapshot time', () => {
	136	  const html = renderDeploys(snapshot, {});
	137	  assert.match(html, /<h1>Deploys<\/h1>/);
	138	  assert.match(html, /Snapshot 2026-10-01T09:30:00Z/);
	139	});
	140	
	141	test('has the seven columns in order', () => {
	142	  const html = renderDeploys(snapshot, {});
	143	  const labels = ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author'];
	144	  const positions = labels.map((l) => html.indexOf(`${l}`, html.indexOf('<thead>')));
	145	  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
	146	  assert.ok(positions.every((p) => p > 0));
	147	});
	148	
	149	test('lists newest first by default', () => {
	150	  const html = renderDeploys(snapshot, {});
	151	  assert.ok(html.indexOf('<td>search</td>') < html.indexOf('<td>billing</td>'));
	152	  assert.match(html, /aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼/);
	153	});
	154	
	155	test('sorts by started ascending', () => {
	156	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	157	  assert.ok(html.indexOf('<td>billing</td>') < html.indexOf('<td>search</td>'));
	158	});
	159	
	160	test('sorts by service both ways, newest first within a service', () => {
	161	  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	162	  assert.ok(asc.indexOf('<td>billing</td>') < asc.indexOf('<td>notifications</td>'));
	163	  assert.ok(asc.indexOf('<td>notifications</td>') < asc.indexOf('<td>search</td>'));
	164	  assert.ok(asc.indexOf('<td>0.9.4</td>') < asc.indexOf('<td>0.9.3</td>'));
	165	  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	166	  assert.ok(desc.indexOf('<td>search</td>') < desc.indexOf('<td>billing</td>'));
	167	});
	168	
	169	test('filters by environment and keeps the sort in the form', () => {
	170	  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
	171	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	172	  assert.doesNotMatch(html, /<td>notifications<\/td>/);
	173	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	174	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	175	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	176	});
	177	
	178	test('sort links keep the filter', () => {
	179	  const html = renderDeploys(snapshot, { env: 'staging' });
	180	  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/);
	181	});
	182	
	183	test('offers all environments by default', () => {
	184	  const html = renderDeploys(snapshot, {});
	185	  assert.match(html, /<option value="all" selected>All environments<\/option><option value="production">production<\/option><option value="staging">staging<\/option>/);
	186	});
	187	
	188	test('colors each status', () => {
	189	  const html = renderDeploys(snapshot, {});
	190	  assert.match(html, /ui-chip--ok">succeeded</);
	191	  assert.match(html, /ui-chip--bad">failed</);
	192	  assert.match(html, /ui-chip--warn">rolled-back</);
	193	  assert.match(html, /ui-chip--info">in-progress</);
	194	});
	195	
	196	test('shows an unknown status in a muted chip', () => {
	197	  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], status: 'queued' }] }, {});
	198	  assert.match(html, /ui-chip--muted">queued</);
	199	});
	200	
	201	test('formats durations', () => {
	202	  assert.equal(formatDuration(snapshot.deploys[1]), '4m 12s');
	203	  assert.equal(formatDuration(snapshot.deploys[2]), '21m 40s');
	204	  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
	205	  assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:30Z' }), '0m 30s');
	206	  assert.match(renderDeploys(snapshot, {}), /<td>4m 12s<\/td>/);
	207	});
	208	
	209	test('names the environment when the filter matches nothing', () => {
	210	  const only = { ...snapshot, deploys: [snapshot.deploys[1]] };
	211	  const html = renderDeploys(only, { env: 'staging' });
	212	  assert.match(html, /No deploys in staging/);
	213	  assert.doesNotMatch(html, /<table/);
	214	});
	215	
	216	test('says no deploys when the snapshot is empty', () => {
	217	  const html = renderDeploys({ ...snapshot, deploys: [] }, {});
	218	  assert.match(html, /No deploys</);
	219	  assert.doesNotMatch(html, /No deploys in/);
	220	});
	221	
	222	test('falls back to defaults for unknown query values', () => {
	223	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'up' });
	224	  assert.match(html, /<option value="all" selected>/);
	225	  assert.ok(html.indexOf('<td>search</td>') < html.indexOf('<td>billing</td>'));
	226	  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
	227	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	228	});
	229	
	230	test('escapes snapshot text', () => {
	231	  const evil = { ...snapshot.deploys[1], service: '<b>x</b>', author: '"a"' };
	232	  const html = renderDeploys({ ...snapshot, deploys: [evil] }, {});
	233	  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
	234	  assert.match(html, /&quot;a&quot;/);
	235	});
	236	```
	237	
	238	- [ ] **Step 2: Run them and see them fail**
	239	
	240	Run: `node --test test/pages/deploys.test.js`
	241	Expected: fails with a module-not-found error for `src/pages/deploys.js`.
	242	
	243	- [ ] **Step 3: Implement `renderDeploys` and `formatDuration` in `src/pages/deploys.js`** per the behaviour list above.
	244	
	245	- [ ] **Step 4: Run the tests**
	246	
	247	Run: `node --test test/pages/deploys.test.js`
	248	Expected: all pass.
	249	
	250	- [ ] **Step 5: Commit**
	251	
	252	```bash
	253	git add src/pages/deploys.js test/pages/deploys.test.js
	254	git commit -m "feat: render the deploys page"
	255	```
	256	
	257	### Task 3: Route and nav link
	258	
	259	**Risk tier:** standard — wires the page into the server and layout
	260	
	261	**Depends on:** Task 2
	262	
	263	**Files:**
	264	- Modify: `src/server.js:7-17` (import and route)
	265	- Modify: `src/layout.js:3-6` (nav entry)
	266	- Test: `test/server.test.js`
	267	
	268	**Interfaces:**
	269	- Consumes: `renderDeploys` from `src/pages/deploys.js` (Task 2).
	270	- Produces: route `'/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`; NAV entry `{ href: '/deploys', label: 'Deploys' }` after Services.
	271	
	272	**Mirror:** `test/server.test.js:6-19`.
	273	
	274	- [ ] **Step 1: Write the failing tests** in `test/server.test.js`
	275	
	276	```js
	277	test('renders the deploys page inside the layout', async () => {
	278	  const res = await handle('/deploys?env=staging');
	279	  assert.equal(res.status, 200);
	280	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	281	  assert.match(res.body, /aria-current="page">Deploys</);
	282	  assert.match(res.body, /href="\/services">Services<\/a><a href="\/deploys"/);
	283	  assert.match(res.body, /<td>search<\/td>/);
	284	});
	285	
	286	test('answers 503 when the deploys snapshot cannot be read', async () => {
	287	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	288	  const res = await handle('/deploys', { dataDir });
	289	  assert.equal(res.status, 503);
	290	  assert.match(res.body, /Snapshot unavailable/);
	291	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	292	});
	293	```
	294	
	295	- [ ] **Step 2: Run them and see them fail**
	296	
	297	Run: `node --test test/server.test.js`
	298	Expected: both new tests fail (404 from the router).
	299	
	300	- [ ] **Step 3: Add the route in `src/server.js` and the nav entry in `src/layout.js`.**
	301	
	302	- [ ] **Step 4: Run the full suite and look at the page**
	303	
	304	Run: `npm test`
	305	Expected: all tests pass.
	306	
	307	Run: `node -e "import('./src/server.js').then(async m => { const r = await m.handle('/deploys?sort=service&dir=asc'); console.log(r.status, r.body.length) })"`
	308	Expected: `200` and a non-zero length.
	309	
	310	- [ ] **Step 5: Commit**
	311	
	312	```bash
	313	git add src/server.js src/layout.js test/server.test.js
	314	git commit -m "feat: add the Deploys route and nav link"
	315	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-b854/home/.cache/hyperpowers/codex-review/f9888927f2604ac520fe20694c3270701e80ad3d/run-2hvK83hX/adjudications.md

	1	# Adjudications for the plan gate
	2	
	3	No spec gate ran; the spec is marked Approved by the user.
	4	
	5	Decision: the vendored filterBar (src/ui/filter-bar.js:18) keeps only the first `keep` entry via `.slice(0, 1)`. The spec requires the environment filter to keep the current sort (sort and dir), so the plan removes the slice (Task 1).
	6	
	7	## Risk Tier Rubric (verbatim)
	8	
	9	- **high** — touches approval-authority code (verdict-normalize,
	10	  gate-round, ungated-ledger, or any script whose output other machinery
	11	  trusts), concurrency/locking, security surfaces, destructive git
	12	  operations, or durable-record writers.
	13	- **standard** — multi-file integration, new scripts, skill text that
	14	  changes a behaviour rule, anything not clearly low or high. The default.
	15	- **low** — documentation; skill prose that changes no behaviour rule;
	16	  test-only changes; mechanical edits (renames, moves, reference and typo
	17	  fixes).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
