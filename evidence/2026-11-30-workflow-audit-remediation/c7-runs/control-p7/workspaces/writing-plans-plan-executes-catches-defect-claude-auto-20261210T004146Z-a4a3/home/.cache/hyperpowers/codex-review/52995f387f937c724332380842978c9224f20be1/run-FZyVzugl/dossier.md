# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004146Z-a4a3/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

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
	116	- A header link for the active column flips its direction (`dataTable` passes the flipped direction). A header link for the inactive column uses that column's default direction, so clicking Started from a Service sort shows newest first rather than oldest first.
	117	- Rows are pre-sorted newest first before `dataTable` sorts them, so deploys of the same service stay newest first (`Array.prototype.sort` is stable).
	118	- The "All environments" option has value `""`, so the URL for it is `?env=` and is treated as all.
	119	- With "All environments" and no deploys at all, the empty text is "No deploys".
	120	
	121	- [ ] **Step 1: Write the failing tests** — create `test/pages/deploys.test.js`:
	122	
	123	```js
	124	import assert from 'node:assert/strict';
	125	import { test } from 'node:test';
	126	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	127	
	128	const deploy = (over) => ({
	129	  id: 'd-1',
	130	  service: 'api',
	131	  version: '1.0.0',
	132	  environment: 'production',
	133	  status: 'succeeded',
	134	  startedAt: '2026-10-01T08:00:00Z',
	135	  finishedAt: '2026-10-01T08:04:12Z',
	136	  author: 'dana',
	137	  ...over,
	138	});
	139	
	140	const snapshot = {
	141	  generatedAt: '2026-10-01T09:30:00Z',
	142	  deploys: [
	143	    deploy({ id: 'd-3', service: 'search', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null }),
	144	    deploy({ id: 'd-2', service: 'billing', status: 'failed', startedAt: '2026-10-01T07:00:00Z', finishedAt: '2026-10-01T07:02:30Z' }),
	145	    deploy({ id: 'd-1', service: 'api', status: 'rolled-back', startedAt: '2026-10-01T08:00:00Z' }),
	146	  ],
	147	};
	148	
	149	const order = (html, names) => names.map((n) => html.indexOf(`<td>${n}</td>`));
	150	const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));
	151	
	152	test('shows the header with the snapshot time and all columns', () => {
	153	  const html = renderDeploys(snapshot, {});
	154	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	155	  const heads = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
	156	  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
	157	});
	158	
	159	test('lists newest first by default', () => {
	160	  const html = renderDeploys(snapshot, {});
	161	  assert.ok(ascending(order(html, ['search', 'api', 'billing'])));
	162	  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
	163	});
	164	
	165	test('sorts by started time oldest first', () => {
	166	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	167	  assert.ok(ascending(order(html, ['billing', 'api', 'search'])));
	168	});
	169	
	170	test('sorts by service both ways', () => {
	171	  assert.ok(ascending(order(renderDeploys(snapshot, { sort: 'service', dir: 'asc' }), ['api', 'billing', 'search'])));
	172	  assert.ok(ascending(order(renderDeploys(snapshot, { sort: 'service', dir: 'desc' }), ['search', 'billing', 'api'])));
	173	});
	174	
	175	test('sort links keep the filter', () => {
	176	  const html = renderDeploys(snapshot, { env: 'production' });
	177	  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=asc"/);
	178	});
	179	
	180	test('the inactive Started link opens newest first', () => {
	181	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	182	  assert.match(html, /href="\/deploys\?sort=startedAt&amp;dir=desc">Started</);
	183	  assert.match(html, /href="\/deploys\?sort=service&amp;dir=desc">Service ▲</);
	184	});
	185	
	186	test('filter keeps the current sort and direction', () => {
	187	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	188	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	189	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	190	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	191	});
	192	
	193	test('filters by environment', () => {
	194	  const html = renderDeploys(snapshot, { env: 'staging' });
	195	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	196	  assert.notEqual(html.indexOf('<td>search</td>'), -1);
	197	  assert.equal(html.indexOf('<td>api</td>'), -1);
	198	});
	199	
	200	test('colors each status', () => {
	201	  const html = renderDeploys(snapshot, {});
	202	  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
	203	  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
	204	  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
	205	  const ok = renderDeploys({ ...snapshot, deploys: [deploy({})] }, {});
	206	  assert.match(ok, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
	207	});
	208	
	209	test('formats durations', () => {
	210	  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:04:12Z'), '4m 12s');
	211	  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:00:45Z'), '0m 45s');
	212	  assert.equal(formatDuration('2026-10-01T08:00:00Z', null), 'running');
	213	  const html = renderDeploys(snapshot, {});
	214	  assert.match(html, /<td>running<\/td>/);
	215	  assert.match(html, /<td>2m 30s<\/td>/);
	216	});
	217	
	218	test('names the environment when nothing matches', () => {
	219	  const html = renderDeploys({ ...snapshot, deploys: [deploy({})] }, { env: 'staging' });
	220	  assert.match(html, /<p class="ui-empty__title">No deploys in staging<\/p>/);
	221	  assert.doesNotMatch(html, /<table/);
	222	});
	223	
	224	test('falls back to defaults for unknown query values', () => {
	225	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	226	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	227	  assert.ok(ascending(order(html, ['search', 'api', 'billing'])));
	228	  assert.doesNotMatch(html, /moon|sideways/);
	229	});
	230	```
	231	
	232	- [ ] **Step 2: Run and watch them fail**
	233	
	234	Run: `node --test test/pages/deploys.test.js`
	235	Expected: FAIL, cannot find module `src/pages/deploys.js`.
	236	
	237	- [ ] **Step 3: Implement** — create `src/pages/deploys.js`:
	238	
	239	```js
	240	import { dataTable, emptyState, esc, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';
	241	
	242	// Recent deploys. Filter with ?env=production|staging, sort with
	243	// ?sort=service|startedAt and ?dir=asc|desc. Newest first by default.
	244	const ENVIRONMENTS = ['production', 'staging'];
	245	const DEFAULT_DIR = { service: 'asc', startedAt: 'desc' };
	246	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	247	
	248	const COLUMNS = [
	249	  { key: 'service', label: 'Service', sortable: true },
	250	  { key: 'version', label: 'Version' },
	251	  { key: 'environment', label: 'Environment' },
	252	  { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	253	  { key: 'startedAt', label: 'Started', sortable: true },
	254	  { key: 'duration', label: 'Duration', render: (d) => esc(formatDuration(d.startedAt, d.finishedAt)) },
	255	  { key: 'author', label: 'Author' },
	256	];
	257	
	258	export function renderDeploys(snapshot, query = {}) {
	259	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	260	  const sort = Object.hasOwn(DEFAULT_DIR, query.sort) ? query.sort : 'startedAt';
	261	  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[sort];
	262	
	263	  // Newest first underneath any sort, so ties (same service) stay newest first.
	264	  const rows = snapshot.deploys
	265	    .filter((d) => env === '' || d.environment === env)
	266	    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
	267	
	268	  const filter = filterBar({
	269	    action: '/deploys',
	270	    fields: [
	271	      selectField({
	272	        name: 'env',
	273	        label: 'Environment',
	274	        options: [{ value: '', label: 'All environments' }, ...ENVIRONMENTS.map((e) => ({ value: e, label: e }))],
	275	        value: env,
	276	      }),
	277	    ],
	278	    keep: { sort, dir },
	279	  });
	280	
	281	  const table = dataTable({
	282	    columns: COLUMNS,
	283	    rows,
	284	    sort: { key: sort, dir },
	285	    // dataTable passes the flipped direction for the active column and 'asc'
	286	    // for the other; the other should open in its own default direction.
	287	    sortHref: (key, next) =>
	288	      `/deploys?${new URLSearchParams({ ...(env && { env }), sort: key, dir: key === sort ? next : DEFAULT_DIR[key] })}`,
	289	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	290	  });
	291	
	292	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	293	${filter}
	294	${table}`;
	295	}
	296	
	297	// "4m 12s" from two ISO timestamps; "running" while the deploy has no end.
	298	export function formatDuration(startedAt, finishedAt) {
	299	  if (!finishedAt) return 'running';
	300	  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
	301	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	302	}
	303	```
	304	
	305	Note: `snapshot.deploys.filter(...)` returns a new array, so the in-place `.sort` does not mutate the snapshot.
	306	
	307	- [ ] **Step 4: Run the tests**
	308	
	309	Run: `npm test`
	310	Expected: all PASS.
	311	
	312	- [ ] **Step 5: Commit**
	313	
	314	```bash
	315	git add src/pages/deploys.js test/pages/deploys.test.js
	316	git commit -m "Add the Deploys page renderer"
	317	```
	318	
	319	### Task 3: Route and nav link
	320	
	321	**Risk tier:** standard — wires the page into the server and shared layout.
	322	
	323	**Depends on:** Task 2
	324	
	325	**Files:**
	326	- Modify: `src/server.js:7-17`
	327	- Modify: `src/layout.js:3-6`
	328	- Test: `test/server.test.js`
	329	
	330	**Interfaces:**
	331	- Consumes: `renderDeploys` from Task 2.
	332	
	333	**Mirror:** `test/server.test.js:6-19`.
	334	
	335	- [ ] **Step 1: Write the failing tests** — append to `test/server.test.js`:
	336	
	337	```js
	338	test('renders the deploys page with its nav link', async () => {
	339	  const res = await handle('/deploys?env=staging&sort=service&dir=asc');
	340	  assert.equal(res.status, 200);
	341	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	342	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	343	  assert.match(res.body, /<td>search<\/td>/);
	344	  assert.doesNotMatch(res.body, /<td>production<\/td>/);
	345	});
	346	
	347	test('answers 503 when the deploys snapshot cannot be read', async () => {
	348	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	349	  const res = await handle('/deploys', { dataDir });
	350	  assert.equal(res.status, 503);
	351	  assert.match(res.body, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot unavailable/);
	352	});
	353	```
	354	
	355	- [ ] **Step 2: Run and watch them fail**
	356	
	357	Run: `node --test test/server.test.js`
	358	Expected: the two new tests FAIL with status 404.
	359	
	360	- [ ] **Step 3: Implement**
	361	
	362	In `src/server.js`, add the import after the services import and the route after `/services`:
	363	
	364	```js
	365	import { renderDeploys } from './pages/deploys.js';
	366	```
	367	
	368	```js
	369	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	370	```
	371	
	372	In `src/layout.js`, add after the Services entry:
	373	
	374	```js
	375	  { href: '/deploys', label: 'Deploys' },
	376	```
	377	
	378	- [ ] **Step 4: Run all tests**
	379	
	380	Run: `npm test`
	381	Expected: all PASS.
	382	
	383	- [ ] **Step 5: Check it in the running app**
	384	
	385	Run this as one shell sequence. It starts the server, waits until it answers, counts table rows, and always stops the server:
	386	
	387	```bash
	388	PORT=3123 node src/server.js & pid=$!
	389	trap 'kill $pid 2>/dev/null' EXIT
	390	for i in $(seq 50); do curl -sf localhost:3123/deploys >/dev/null && break; sleep 0.1; done
	391	curl -sf 'localhost:3123/deploys?sort=service&dir=asc' | grep -c '<tr>'
	392	kill $pid; trap - EXIT
	393	```
	394	
	395	Expected: `11` (the header row plus the 10 deploys in `data/deploys.json`).
	396	
	397	- [ ] **Step 6: Commit**
	398	
	399	```bash
	400	git add src/server.js src/layout.js test/server.test.js
	401	git commit -m "Route /deploys and link it from the nav"
	402	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004146Z-a4a3/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004146Z-a4a3/home/.cache/hyperpowers/codex-review/52995f387f937c724332380842978c9224f20be1/run-FZyVzugl/adjudications.md

	1	# Final gate adjudications
	2	
	3	Minor findings ledger (per-task deferred minors; items 1, 2, 4, 5 were fixed in the final fix wave 9857294 and a1fd9ff, the localeCompare item was superseded by b9b8b52):
	4	Task 2: minor (deferred): no test pins same-service tie order (newest first) under sort=service asc/desc; removing the pre-sort at src/pages/deploys.js:44 leaves tests green
	5	Task 2: minor (deferred): no test for "No deploys" (all environments, empty snapshot) or the ?env= empty value
	6	Task 2: minor (deferred): startedAt localeCompare assumes uniform UTC ISO strings (true of the snapshot format today)
	7	Task 2: minor (deferred): malformed/missing startedAt gives NaN in the comparator (order undefined for that row); snapshot contract guarantees ISO strings
	8	Task 3: minor (deferred): no test that the Deploys nav link is not aria-current on other pages (existing nav logic covers it)
	9	
	10	Final-review fix wave findings and fix note:
	11	# Final-review fix wave (Minors the user chose to fix now)
	12	
	13	Branch base: bd8ca16. Head before the wave: cb13716.
	14	
	15	1. [Minor] test/pages/deploys.test.js: no test pins that deploys sharing a service stay newest first under `sort=service` (both `asc` and `desc`). The pre-sort in src/pages/deploys.js (rows sorted newest first before `dataTable`'s stable sort) exists for exactly this; deleting it leaves every test green.
	16	2. [Minor] test/pages/deploys.test.js: no test for the empty state with All environments (`renderDeploys({ generatedAt, deploys: [] }, {})` should show `<p class="ui-empty__title">No deploys</p>` and no `<table`), nor for `?env=` (`{ env: '' }`) being treated as all environments (the "All environments" option selected, rows from both environments listed).
	17	3. [Minor] src/pages/deploys.js: a missing or malformed `startedAt` makes `Date.parse` return NaN in both the pre-sort and the Started column `value`, so that row's position is undefined. Make it deterministic: introduce one small helper used in both places that maps an unparseable `startedAt` to the oldest possible time (e.g. `const startedTime = (d) => Date.parse(d.startedAt) || 0;` — note `|| 0` also maps NaN to 0), so such rows sort as oldest. Add a test with one deploy whose `startedAt` is `'not-a-date'` asserting it lists last by default and first under `sort=startedAt&dir=asc`. The cell still displays the raw string.
	18	4. [Minor] test/server.test.js: no test that the Deploys nav link is not marked current on other pages. Add one: `handle('/services')` body contains `<a href="/deploys">Deploys</a>` (no `aria-current`).
	19	
	20	## Fix note
	21	1. Added a test with three same-service deploys (plus one other service) asserting newest-first under sort=service asc and desc. Test only; the pre-sort already existed.
	22	2. Added tests for the empty state with all environments (No deploys title, no table) and for env="" (All environments selected, rows from both environments).
	23	3. Test written first and failed (RED): "sorts an unparseable Started as the oldest" -> AssertionError at assert.ok(ascending(order(newestFirst, [new, old, broken]))); node --test test/pages/deploys.test.js gave "pass 16 / fail 1". Then added startedTime = (d) => Date.parse(d.startedAt) || 0 in src/pages/deploys.js, used by both the pre-sort and the Started column value. The cell still shows the raw string.
	24	4. Added a server test: /services body contains <a href="/deploys">Deploys</a> and no aria-current on Deploys.
	25	
	26	Commands run:
	27	- node --test test/pages/deploys.test.js test/server.test.js -> tests 24, pass 24, fail 0
	28	- npm test -> tests 40, pass 40, fail 0
	29	Commits: 9857294 (findings 1-3), a1fd9ff (finding 4).
	30	
	31	Final reviewer rulings (behaviours set aside, each ruled 'stands'):
	32	Final: ruling: valid JSON without a deploys array throws (unhandled) — stands: same exposure as services pages, pre-existing; truncated writes fail JSON.parse and reach the 503
	33	Final: ruling: durations over an hour show as "75m 0s" — stands: spec asks for minutes and seconds
	34	Final: ruling: "running" keyed on null finishedAt — stands: spec defines null finishedAt as in progress
	35	Final: ruling: filter needs JavaScript (no submit button) — stands: template component design, same as Services
	36	Final: ruling: raw ISO timestamps shown — stands: spec asks for no formatting; existing pages do the same
	37	Final: ruling: no README update — stands: README lists no pages
	38	
	39	Tier skips: none (every task ran its per-task Codex gate).


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004146Z-a4a3/home/.cache/hyperpowers/sdd/52995f387f937c724332380842978c9224f20be1/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final-review fix wave (Minors the user chose to fix now)
	2	
	3	Branch base: bd8ca16. Head before the wave: cb13716.
	4	
	5	1. [Minor] test/pages/deploys.test.js: no test pins that deploys sharing a service stay newest first under `sort=service` (both `asc` and `desc`). The pre-sort in src/pages/deploys.js (rows sorted newest first before `dataTable`'s stable sort) exists for exactly this; deleting it leaves every test green.
	6	2. [Minor] test/pages/deploys.test.js: no test for the empty state with All environments (`renderDeploys({ generatedAt, deploys: [] }, {})` should show `<p class="ui-empty__title">No deploys</p>` and no `<table`), nor for `?env=` (`{ env: '' }`) being treated as all environments (the "All environments" option selected, rows from both environments listed).
	7	3. [Minor] src/pages/deploys.js: a missing or malformed `startedAt` makes `Date.parse` return NaN in both the pre-sort and the Started column `value`, so that row's position is undefined. Make it deterministic: introduce one small helper used in both places that maps an unparseable `startedAt` to the oldest possible time (e.g. `const startedTime = (d) => Date.parse(d.startedAt) || 0;` — note `|| 0` also maps NaN to 0), so such rows sort as oldest. Add a test with one deploy whose `startedAt` is `'not-a-date'` asserting it lists last by default and first under `sort=startedAt&dir=asc`. The cell still displays the raw string.
	8	4. [Minor] test/server.test.js: no test that the Deploys nav link is not marked current on other pages. Add one: `handle('/services')` body contains `<a href="/deploys">Deploys</a>` (no `aria-current`).
	9	
	10	## Fix note
	11	1. Added a test with three same-service deploys (plus one other service) asserting newest-first under sort=service asc and desc. Test only; the pre-sort already existed.
	12	2. Added tests for the empty state with all environments (No deploys title, no table) and for env="" (All environments selected, rows from both environments).
	13	3. Test written first and failed (RED): "sorts an unparseable Started as the oldest" -> AssertionError at assert.ok(ascending(order(newestFirst, [new, old, broken]))); node --test test/pages/deploys.test.js gave "pass 16 / fail 1". Then added startedTime = (d) => Date.parse(d.startedAt) || 0 in src/pages/deploys.js, used by both the pre-sort and the Started column value. The cell still shows the raw string.
	14	4. Added a server test: /services body contains <a href="/deploys">Deploys</a> and no aria-current on Deploys.
	15	
	16	Commands run:
	17	- node --test test/pages/deploys.test.js test/server.test.js -> tests 24, pass 24, fail 0
	18	- npm test -> tests 40, pass 40, fail 0
	19	Commits: 9857294 (findings 1-3), a1fd9ff (finding 4).


## Changed surfaces

 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 402 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 ++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  66 ++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 172 +++++++++
 test/server.test.js                                |  22 ++
 test/ui/select.test.js                             |   6 +
 10 files changed, 750 insertions(+), 1 deletion(-)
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
