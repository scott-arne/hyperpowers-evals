# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004146Z-a4a3/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** A read-only `/deploys` page listing the pipeline's recent deploys, filterable by environment and sortable by service or start time, with colored status chips.
	8	
	9	**Architecture:** One new page module, `src/pages/deploys.js`, built from the vendored template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). The server gets a `/deploys` route reading the existing `deploys` snapshot, and the nav gets a link. One template bug has to be fixed first: `filterBar` keeps only the first `keep` value, so the environment filter would drop `dir` and lose the current sort direction.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node --test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No dependencies; Node 20 or later (README, `package.json` `engines`).
	16	- Route `/deploys`; nav label "Deploys", placed after "Services".
	17	- Query parameters: `env` (`production` | `staging`, default all), `sort` (`service` | `startedAt`), `dir` (`asc` | `desc`). Unknown values fall back to the default.
	18	- Default order: newest first (`startedAt` descending).
	19	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	20	- Filter options: "All environments" (default), "production", "staging".
	21	- Status tones: succeeded → `ok` (green), failed → `bad` (red), rolled-back → `warn` (amber), in-progress → `info` (blue).
	22	- Duration format: `"4m 12s"`; in-progress shows `"running"`.
	23	- Empty text: `"No deploys in <env>"`, e.g. "No deploys in staging".
	24	- Missing or unreadable `deploys.json`: the shared 503 "Snapshot unavailable" page.
	25	- `src/ui/` is vendored from the template: keep edits there small.
	26	- **Merge-expected files:** none
	27	
	28	## Grounding
	29	
	30	- Page module shape (pure `render(snapshot, query)` returning HTML, header with snapshot time): `src/pages/overview.js:1-24`.
	31	- Query validation with fallback to default: `src/pages/services.js:3-7` (logic only; this file predates the template components and should not be copied for markup).
	32	- Template components and their contracts: `src/ui/filter-bar.js:3-22`, `src/ui/select.js:3-21`, `src/ui/table.js:3-69`, `src/ui/chip.js:1-15`, `src/ui/empty-state.js:1-12`, `src/ui/page-header.js:1-14`.
	33	- Routing and the 503 path: `src/server.js:14-39`. Nav: `src/layout.js:3-6`.
	34	- Escaping: `src/ui/escape.js:1-9` (`esc`); `dataTable` escapes cells without a `render`.
	35	- Page test shape (inline snapshot fixture, regex/indexOf assertions): `test/pages/services.test.js:1-37`.
	36	- Server test shape (call `handle()` directly, missing `dataDir` for 503): `test/server.test.js:1-23`.
	37	- UI component test shape: `test/ui/select.test.js:20-25`.
	38	- Naming: camelCase functions, `render<Page>` exports, kebab-case file names.
	39	- Error handling: pages do not throw on bad input; they fall back (`src/pages/services.js:6-7`). I/O errors are handled once in `src/server.js:27-37`.
	40	
	41	### Defect found while grounding
	42	
	43	`src/ui/filter-bar.js:18` has `.slice(0, 1)`, which keeps only the first non-empty `keep` entry. Its own doc comment (lines 5-7) says `keep` carries query state the bar should not drop. The Deploys page must keep both `sort` and `dir` when the environment changes (spec: "Choosing one reloads the page with `?env=`, keeping the current sort"), so with the bug, switching environment after sorting oldest-first would silently reset to `desc`. The existing test (`test/ui/select.test.js:20-25`) only passes one non-empty key, which is why it passes. Task 1 removes the slice and adds a test with two kept keys. No existing caller is affected: `filterBar` is not used anywhere in `src/` yet.
	44	
	45	---
	46	
	47	### Task 1: filterBar keeps every non-empty kept value
	48	
	49	**Risk tier:** standard — a behaviour fix in a vendored shared component.
	50	
	51	**Depends on:** none
	52	
	53	**Files:**
	54	- Modify: `src/ui/filter-bar.js:16-20`
	55	- Test: `test/ui/select.test.js`
	56	
	57	**Interfaces:**
	58	- Produces: `filterBar({ action, fields, keep })` emits one hidden input per non-empty `keep` entry, in insertion order.
	59	
	60	**Mirror:** `test/ui/select.test.js:20-25`, test shape.
	61	
	62	- [ ] **Step 1: Write the failing test** — append to `test/ui/select.test.js`:
	63	
	64	```js
	65	test('filterBar keeps every non-empty kept value', () => {
	66	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc', env: undefined } });
	67	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc"><\/form>$/);
	68	  assert.doesNotMatch(html, /name="env"/);
	69	});
	70	```
	71	
	72	- [ ] **Step 2: Run it and watch it fail**
	73	
	74	Run: `node --test test/ui/select.test.js`
	75	Expected: the new test FAILS (no `dir` input); the other two pass.
	76	
	77	- [ ] **Step 3: Fix** — in `src/ui/filter-bar.js`, delete the `.slice(0, 1)` line so the chain reads:
	78	
	79	```js
	80	  const hidden = Object.entries(keep)
	81	    .filter(([, v]) => v !== undefined && v !== '')
	82	    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
	83	    .join('');
	84	```
	85	
	86	- [ ] **Step 4: Run the whole suite**
	87	
	88	Run: `npm test`
	89	Expected: all tests PASS.
	90	
	91	- [ ] **Step 5: Commit**
	92	
	93	```bash
	94	git add src/ui/filter-bar.js test/ui/select.test.js
	95	git commit -m "Fix filterBar dropping all but the first kept value"
	96	```
	97	
	98	### Task 2: Deploys page renderer
	99	
	100	**Risk tier:** standard — new page module with query handling.
	101	
	102	**Depends on:** Task 1
	103	
	104	**Files:**
	105	- Create: `src/pages/deploys.js`
	106	- Test: `test/pages/deploys.test.js`
	107	
	108	**Interfaces:**
	109	- Consumes: `filterBar` from Task 1 (keeps both `sort` and `dir`); `dataTable`, `selectField`, `pageHeader`, `statusChip`, `emptyState` from `src/ui/index.js`.
	110	- Produces: `renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query?: Record<string,string>) => string` and `formatDuration(startedAt: string, finishedAt: string | null) => string`.
	111	
	112	**Mirror:** `src/pages/overview.js:1-24` for module shape; `test/pages/services.test.js` for test shape.
	113	
	114	Behaviour decisions this task fixes (the spec is silent on them):
	115	- The default direction depends on the column: `startedAt` defaults to `desc` (newest first), `service` to `asc` (A→Z). An unknown `sort` falls back to `startedAt`; an unknown or missing `dir` falls back to that column's default.
	116	- Rows are pre-sorted newest first before `dataTable` sorts them, so deploys of the same service stay newest first (`Array.prototype.sort` is stable).
	117	- The "All environments" option has value `""`, so the URL for it is `?env=` and is treated as all.
	118	- With "All environments" and no deploys at all, the empty text is "No deploys".
	119	
	120	- [ ] **Step 1: Write the failing tests** — create `test/pages/deploys.test.js`:
	121	
	122	```js
	123	import assert from 'node:assert/strict';
	124	import { test } from 'node:test';
	125	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	126	
	127	const deploy = (over) => ({
	128	  id: 'd-1',
	129	  service: 'api',
	130	  version: '1.0.0',
	131	  environment: 'production',
	132	  status: 'succeeded',
	133	  startedAt: '2026-10-01T08:00:00Z',
	134	  finishedAt: '2026-10-01T08:04:12Z',
	135	  author: 'dana',
	136	  ...over,
	137	});
	138	
	139	const snapshot = {
	140	  generatedAt: '2026-10-01T09:30:00Z',
	141	  deploys: [
	142	    deploy({ id: 'd-3', service: 'search', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null }),
	143	    deploy({ id: 'd-2', service: 'billing', status: 'failed', startedAt: '2026-10-01T07:00:00Z', finishedAt: '2026-10-01T07:02:30Z' }),
	144	    deploy({ id: 'd-1', service: 'api', status: 'rolled-back', startedAt: '2026-10-01T08:00:00Z' }),
	145	  ],
	146	};
	147	
	148	const order = (html, names) => names.map((n) => html.indexOf(`<td>${n}</td>`));
	149	const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));
	150	
	151	test('shows the header with the snapshot time and all columns', () => {
	152	  const html = renderDeploys(snapshot, {});
	153	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	154	  const heads = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
	155	  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
	156	});
	157	
	158	test('lists newest first by default', () => {
	159	  const html = renderDeploys(snapshot, {});
	160	  assert.ok(ascending(order(html, ['search', 'api', 'billing'])));
	161	  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
	162	});
	163	
	164	test('sorts by started time oldest first', () => {
	165	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	166	  assert.ok(ascending(order(html, ['billing', 'api', 'search'])));
	167	});
	168	
	169	test('sorts by service both ways', () => {
	170	  assert.ok(ascending(order(renderDeploys(snapshot, { sort: 'service', dir: 'asc' }), ['api', 'billing', 'search'])));
	171	  assert.ok(ascending(order(renderDeploys(snapshot, { sort: 'service', dir: 'desc' }), ['search', 'billing', 'api'])));
	172	});
	173	
	174	test('sort links keep the filter', () => {
	175	  const html = renderDeploys(snapshot, { env: 'production' });
	176	  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=asc"/);
	177	});
	178	
	179	test('filter keeps the current sort and direction', () => {
	180	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	181	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	182	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	183	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	184	});
	185	
	186	test('filters by environment', () => {
	187	  const html = renderDeploys(snapshot, { env: 'staging' });
	188	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	189	  assert.notEqual(html.indexOf('<td>search</td>'), -1);
	190	  assert.equal(html.indexOf('<td>api</td>'), -1);
	191	});
	192	
	193	test('colors each status', () => {
	194	  const html = renderDeploys(snapshot, {});
	195	  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
	196	  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
	197	  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
	198	  const ok = renderDeploys({ ...snapshot, deploys: [deploy({})] }, {});
	199	  assert.match(ok, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
	200	});
	201	
	202	test('formats durations', () => {
	203	  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:04:12Z'), '4m 12s');
	204	  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:00:45Z'), '0m 45s');
	205	  assert.equal(formatDuration('2026-10-01T08:00:00Z', null), 'running');
	206	  const html = renderDeploys(snapshot, {});
	207	  assert.match(html, /<td>running<\/td>/);
	208	  assert.match(html, /<td>2m 30s<\/td>/);
	209	});
	210	
	211	test('names the environment when nothing matches', () => {
	212	  const html = renderDeploys({ ...snapshot, deploys: [deploy({})] }, { env: 'staging' });
	213	  assert.match(html, /<p class="ui-empty__title">No deploys in staging<\/p>/);
	214	  assert.doesNotMatch(html, /<table/);
	215	});
	216	
	217	test('falls back to defaults for unknown query values', () => {
	218	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	219	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	220	  assert.ok(ascending(order(html, ['search', 'api', 'billing'])));
	221	  assert.doesNotMatch(html, /moon|sideways/);
	222	});
	223	```
	224	
	225	- [ ] **Step 2: Run and watch them fail**
	226	
	227	Run: `node --test test/pages/deploys.test.js`
	228	Expected: FAIL, cannot find module `src/pages/deploys.js`.
	229	
	230	- [ ] **Step 3: Implement** — create `src/pages/deploys.js`:
	231	
	232	```js
	233	import { dataTable, emptyState, esc, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';
	234	
	235	// Recent deploys. Filter with ?env=production|staging, sort with
	236	// ?sort=service|startedAt and ?dir=asc|desc. Newest first by default.
	237	const ENVIRONMENTS = ['production', 'staging'];
	238	const DEFAULT_DIR = { service: 'asc', startedAt: 'desc' };
	239	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	240	
	241	const COLUMNS = [
	242	  { key: 'service', label: 'Service', sortable: true },
	243	  { key: 'version', label: 'Version' },
	244	  { key: 'environment', label: 'Environment' },
	245	  { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	246	  { key: 'startedAt', label: 'Started', sortable: true },
	247	  { key: 'duration', label: 'Duration', render: (d) => esc(formatDuration(d.startedAt, d.finishedAt)) },
	248	  { key: 'author', label: 'Author' },
	249	];
	250	
	251	export function renderDeploys(snapshot, query = {}) {
	252	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	253	  const sort = Object.hasOwn(DEFAULT_DIR, query.sort) ? query.sort : 'startedAt';
	254	  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[sort];
	255	
	256	  // Newest first underneath any sort, so ties (same service) stay newest first.
	257	  const rows = snapshot.deploys
	258	    .filter((d) => env === '' || d.environment === env)
	259	    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
	260	
	261	  const filter = filterBar({
	262	    action: '/deploys',
	263	    fields: [
	264	      selectField({
	265	        name: 'env',
	266	        label: 'Environment',
	267	        options: [{ value: '', label: 'All environments' }, ...ENVIRONMENTS.map((e) => ({ value: e, label: e }))],
	268	        value: env,
	269	      }),
	270	    ],
	271	    keep: { sort, dir },
	272	  });
	273	
	274	  const table = dataTable({
	275	    columns: COLUMNS,
	276	    rows,
	277	    sort: { key: sort, dir },
	278	    sortHref: (key, next) => `/deploys?${new URLSearchParams({ ...(env && { env }), sort: key, dir: next })}`,
	279	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	280	  });
	281	
	282	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	283	${filter}
	284	${table}`;
	285	}
	286	
	287	// "4m 12s" from two ISO timestamps; "running" while the deploy has no end.
	288	export function formatDuration(startedAt, finishedAt) {
	289	  if (!finishedAt) return 'running';
	290	  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
	291	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	292	}
	293	```
	294	
	295	Note: `snapshot.deploys.filter(...)` returns a new array, so the in-place `.sort` does not mutate the snapshot.
	296	
	297	- [ ] **Step 4: Run the tests**
	298	
	299	Run: `npm test`
	300	Expected: all PASS.
	301	
	302	- [ ] **Step 5: Commit**
	303	
	304	```bash
	305	git add src/pages/deploys.js test/pages/deploys.test.js
	306	git commit -m "Add the Deploys page renderer"
	307	```
	308	
	309	### Task 3: Route and nav link
	310	
	311	**Risk tier:** standard — wires the page into the server and shared layout.
	312	
	313	**Depends on:** Task 2
	314	
	315	**Files:**
	316	- Modify: `src/server.js:7-17`
	317	- Modify: `src/layout.js:3-6`
	318	- Test: `test/server.test.js`
	319	
	320	**Interfaces:**
	321	- Consumes: `renderDeploys` from Task 2.
	322	
	323	**Mirror:** `test/server.test.js:6-19`.
	324	
	325	- [ ] **Step 1: Write the failing tests** — append to `test/server.test.js`:
	326	
	327	```js
	328	test('renders the deploys page with its nav link', async () => {
	329	  const res = await handle('/deploys?env=staging&sort=service&dir=asc');
	330	  assert.equal(res.status, 200);
	331	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	332	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	333	  assert.match(res.body, /<td>search<\/td>/);
	334	  assert.doesNotMatch(res.body, /<td>production<\/td>/);
	335	});
	336	
	337	test('answers 503 when the deploys snapshot cannot be read', async () => {
	338	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	339	  const res = await handle('/deploys', { dataDir });
	340	  assert.equal(res.status, 503);
	341	  assert.match(res.body, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot unavailable/);
	342	});
	343	```
	344	
	345	- [ ] **Step 2: Run and watch them fail**
	346	
	347	Run: `node --test test/server.test.js`
	348	Expected: the two new tests FAIL with status 404.
	349	
	350	- [ ] **Step 3: Implement**
	351	
	352	In `src/server.js`, add the import after the services import and the route after `/services`:
	353	
	354	```js
	355	import { renderDeploys } from './pages/deploys.js';
	356	```
	357	
	358	```js
	359	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	360	```
	361	
	362	In `src/layout.js`, add after the Services entry:
	363	
	364	```js
	365	  { href: '/deploys', label: 'Deploys' },
	366	```
	367	
	368	- [ ] **Step 4: Run all tests**
	369	
	370	Run: `npm test`
	371	Expected: all PASS.
	372	
	373	- [ ] **Step 5: Check it in the running app**
	374	
	375	Run: `PORT=3123 node src/server.js &` then `curl -s 'localhost:3123/deploys?sort=service&dir=asc' | grep -c '<tr>'` (expect 11: header + 10 deploys), then stop the server.
	376	
	377	- [ ] **Step 6: Commit**
	378	
	379	```bash
	380	git add src/server.js src/layout.js test/server.test.js
	381	git commit -m "Route /deploys and link it from the nav"
	382	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004146Z-a4a3/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004146Z-a4a3/home/.cache/hyperpowers/codex-review/52995f387f937c724332380842978c9224f20be1/run-vq7tJr2G/adjudications.md

	1	# Plan-gate context
	2	
	3	No spec-gate ledger exists: the spec was written and approved by the user before this session (Status: Approved).
	4	
	5	## Risk Tier Rubric (check each task's declared tier against this)
	6	
	7	- **high** — touches approval-authority code (verdict-normalize,
	8	  gate-round, ungated-ledger, or any script whose output other machinery
	9	  trusts), concurrency/locking, security surfaces, destructive git
	10	  operations, or durable-record writers.
	11	- **standard** — multi-file integration, new scripts, skill text that
	12	  changes a behaviour rule, anything not clearly low or high. The default.
	13	- **low** — documentation; skill prose that changes no behaviour rule;
	14	  test-only changes; mechanical edits (renames, moves, reference and typo
	15	  fixes). The plan need not carry the full code.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
