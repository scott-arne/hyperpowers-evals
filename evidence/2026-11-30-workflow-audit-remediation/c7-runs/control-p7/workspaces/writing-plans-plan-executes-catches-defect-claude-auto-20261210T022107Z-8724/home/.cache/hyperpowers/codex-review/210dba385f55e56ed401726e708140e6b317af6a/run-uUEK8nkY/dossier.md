# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022107Z-8724/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** A read-only `/deploys` page listing the last 50 deploys from `data/deploys.json`, filterable by environment and sortable by service or start time, with colored status chips.
	8	
	9	**Architecture:** One new page module, `src/pages/deploys.js`, built from the vendored template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). The server gets one more route entry and the layout one more nav link; the existing route loop already handles the 503. One small fix to the vendored `filterBar` comes first, because the page cannot keep both `sort` and `dir` across a filter change without it.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node --test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No dependencies; Node 20 or later (`package.json` `engines`).
	16	- Tests run with `node --test` (`npm test`).
	17	- Route `/deploys`; nav link labelled "Deploys", placed after "Services".
	18	- Environment filter options: "All environments" (default), "production", "staging"; query parameter `env`.
	19	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	20	- Default order: newest first (Started, descending). Sortable: Service and Started, both directions, via `?sort=` and `?dir=`.
	21	- Status tones: succeeded → green (`ok`), failed → red (`bad`), rolled-back → amber (`warn`), in-progress → blue (`info`).
	22	- Duration: `finishedAt − startedAt` as "4m 12s"; in-progress shows "running".
	23	- Empty filter result: "No deploys in staging" (the chosen environment) instead of the table.
	24	- Unknown `env`, `sort` or `dir` falls back to the default. Missing or unreadable `deploys.json` → the shared 503 "Snapshot unavailable" page.
	25	- `src/ui/` is vendored from the Harbor admin template: keep local edits small (`src/ui/index.js:1-2`).
	26	
	27	## Grounding
	28	
	29	- Page module shape (pure `render(snapshot, query)` returning HTML, query read from a plain object): `src/pages/overview.js:1-24` uses the template components; `src/pages/services.js:5-7` shows query fallback to defaults. Follow overview's component use, not services' hand-rolled HTML.
	30	- Route registration and the 503 path: `src/server.js:14-17` (`ROUTES`), `src/server.js:26-37` (snapshot read failure → 503).
	31	- Nav: `src/layout.js:3-6` (`NAV` array).
	32	- Snapshot subtitle: `src/pages/overview.js:20` (`Snapshot ${snapshot.generatedAt}`).
	33	- Chips: `src/ui/chip.js:12-15`; tones are `ok | warn | bad | info | muted`, colors in `public/harbor.css:2,22-27`.
	34	- Table sorting and sort links: `src/ui/table.js:20-56` (`sort: {key, dir}`, `sortHref(key, dir)`, `value` for the sort key, `empty` HTML when no rows).
	35	- Filter form: `src/ui/filter-bar.js:15-22`, `src/ui/select.js:13-21`; `public/harbor.js:1-5` auto-submits on change.
	36	- Escaping: `src/ui/escape.js:2-9` (`esc`); `dataTable` escapes cells without `render`, `render` output is trusted HTML so it must escape itself.
	37	- Page test shape: `test/pages/overview.test.js:1-19` (inline fixture snapshot, regex asserts on HTML, `indexOf` for order in `test/pages/services.test.js:13-16`).
	38	- Server test shape: `test/server.test.js:6-19` (`handle(url, { dataDir })`, missing dir for 503).
	39	- Component test shape: `test/ui/select.test.js:20-25`.
	40	- Error handling: none beyond the server's catch; pages assume a well-formed snapshot, as the existing pages do.
	41	
	42	### Defect found while grounding
	43	
	44	`filterBar` (`src/ui/filter-bar.js:18`) has `.slice(0, 1)`, so it keeps only the **first** non-empty `keep` entry, though its doc says it carries the query state the bar should not drop. The spec requires the environment filter to keep the current sort, which on this page is two parameters, `sort` and `dir`. With the bug, choosing an environment after sorting Service ascending would drop `dir` and the page would fall back to a different direction. Task 1 removes the slice. It is a one-line local edit to vendored code, within "keep local edits small", and no existing caller depends on the truncation (only the test passes a single non-empty value).
	45	
	46	---
	47	
	48	### Task 1: filterBar keeps every non-empty value
	49	
	50	**Risk tier:** standard — changes shared vendored component behaviour that other pages may use.
	51	
	52	**Depends on:** none
	53	
	54	**Files:**
	55	- Modify: `src/ui/filter-bar.js:18`
	56	- Test: `test/ui/select.test.js`
	57	
	58	**Interfaces:**
	59	- Produces: `filterBar({ action, fields, keep })` emits one hidden input per `keep` entry whose value is neither `undefined` nor `''`, in object order.
	60	
	61	**Mirror:** `test/ui/select.test.js:20-25`
	62	
	63	- [ ] **Step 1: Write the failing test** — append to `test/ui/select.test.js`:
	64	
	65	```js
	66	test('filterBar keeps every non-empty value, not just the first', () => {
	67	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	68	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	69	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	70	});
	71	```
	72	
	73	- [ ] **Step 2: Run it and see it fail**
	74	
	75	Run: `node --test test/ui/select.test.js`
	76	Expected: the new test FAILS on the `dir` assertion.
	77	
	78	- [ ] **Step 3: Remove the truncation** — in `src/ui/filter-bar.js` delete the line `    .slice(0, 1)` so the chain reads:
	79	
	80	```js
	81	  const hidden = Object.entries(keep)
	82	    .filter(([, v]) => v !== undefined && v !== '')
	83	    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
	84	    .join('');
	85	```
	86	
	87	- [ ] **Step 4: Run the whole suite**
	88	
	89	Run: `npm test`
	90	Expected: all tests PASS (the existing `filterBar carries kept query values` test still passes: `dir: ''` is still skipped).
	91	
	92	- [ ] **Step 5: Commit**
	93	
	94	```bash
	95	git add src/ui/filter-bar.js test/ui/select.test.js
	96	git commit -m "Fix filterBar dropping all but the first kept value"
	97	```
	98	
	99	---
	100	
	101	### Task 2: Deploys page renderer
	102	
	103	**Risk tier:** standard — new page module with query handling and escaping.
	104	
	105	**Depends on:** Task 1
	106	
	107	**Files:**
	108	- Create: `src/pages/deploys.js`
	109	- Test: `test/pages/deploys.test.js`
	110	
	111	**Interfaces:**
	112	- Consumes: `filterBar` from Task 1 (keeps both `sort` and `dir`); `pageHeader`, `selectField`, `dataTable`, `statusChip`, `emptyState`, `esc` from `src/ui/index.js`.
	113	- Produces: `export function renderDeploys(snapshot, query)` → HTML string. `snapshot` is `{ generatedAt: string, deploys: Deploy[] }`; `query` is a plain object of query-string values (may be `{}`). Also `export function formatDuration(startedAt, finishedAt)` → `string` (`"4m 12s"` or `"running"` when `finishedAt` is null).
	114	
	115	**Mirror:** `src/pages/overview.js:1-24` (component use), `test/pages/overview.test.js:1-19` (test shape)
	116	
	117	Behaviour decisions the spec leaves open, settled here:
	118	- `env` must be `production` or `staging`, otherwise all environments. The "All environments" option has value `''`, so choosing it submits `env=` which falls back to all.
	119	- `sort` must be `service` or `startedAt`, otherwise `startedAt`. `dir` must be `asc` or `desc`; otherwise it takes the column's natural default: `asc` for `service`, `desc` for `startedAt`. Unknown `sort` resets `dir` handling to the `startedAt` default too, so `?sort=moon&dir=asc` gives oldest-first by Started — the `dir` was valid, only the sort fell back.
	120	- Ties under the Service sort keep snapshot order (newest first), since `Array.prototype.sort` is stable.
	121	- Sort links keep `env` only when an environment is chosen, e.g. `?env=staging&sort=service&dir=asc`, and `?sort=service&dir=asc` for all.
	122	- The filter always keeps the effective `sort` and `dir`.
	123	- Empty result with an environment chosen: "No deploys in staging". With all environments and an empty snapshot: "No deploys".
	124	- Duration rounds to whole seconds; under a minute shows "0m 45s".
	125	
	126	- [ ] **Step 1: Write the failing tests** — create `test/pages/deploys.test.js`:
	127	
	128	```js
	129	import assert from 'node:assert/strict';
	130	import { test } from 'node:test';
	131	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	132	
	133	const snapshot = {
	134	  generatedAt: '2026-10-01T09:30:00Z',
	135	  deploys: [
	136	    { id: 'd-4', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
	137	    { id: 'd-3', service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
	138	    { id: 'd-2', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
	139	    { id: 'd-1', service: 'api-gateway', version: '3.14.2', environment: 'production', status: 'rolled-back', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:12:48Z', author: '<dana>' },
	140	  ],
	141	};
	142	
	143	const order = (html, names) => names.map((n) => html.indexOf(`<td>${n}</td>`));
	144	const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));
	145	
	146	test('shows the header with the snapshot time', () => {
	147	  const html = renderDeploys(snapshot, {});
	148	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	149	});
	150	
	151	test('lists the columns in order, newest first by default', () => {
	152	  const html = renderDeploys(snapshot, {});
	153	  const heads = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
	154	  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
	155	  assert.ok(ascending(order(html, ['search', 'notifications', 'billing', 'api-gateway'])));
	156	  assert.match(html, /<th aria-sort="descending"><a href="\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
	157	});
	158	
	159	test('sorts by started, oldest first', () => {
	160	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	161	  assert.ok(ascending(order(html, ['api-gateway', 'billing', 'notifications', 'search'])));
	162	});
	163	
	164	test('sorts by service both ways', () => {
	165	  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	166	  assert.ok(ascending(order(asc, ['api-gateway', 'billing', 'notifications', 'search'])));
	167	  assert.match(asc, /<a href="\?sort=service&amp;dir=desc">Service ▲<\/a>/);
	168	  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	169	  assert.ok(ascending(order(desc, ['search', 'notifications', 'billing', 'api-gateway'])));
	170	});
	171	
	172	test('filters by environment and keeps the sort', () => {
	173	  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
	174	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	175	  assert.match(html, /<td>billing<\/td>/);
	176	  assert.doesNotMatch(html, /<td>notifications<\/td>/);
	177	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	178	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	179	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	180	});
	181	
	182	test('sort links keep the filter', () => {
	183	  const html = renderDeploys(snapshot, { env: 'staging' });
	184	  assert.match(html, /<a href="\?env=staging&amp;sort=service&amp;dir=asc">Service<\/a>/);
	185	});
	186	
	187	test('offers all environments by default', () => {
	188	  const html = renderDeploys(snapshot, {});
	189	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	190	  assert.match(html, /<option value="production">production<\/option>/);
	191	});
	192	
	193	test('colors each status', () => {
	194	  const html = renderDeploys(snapshot, {});
	195	  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
	196	  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
	197	  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
	198	  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
	199	});
	200	
	201	test('formats durations in minutes and seconds', () => {
	202	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
	203	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:45Z'), '0m 45s');
	204	  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
	205	  const html = renderDeploys(snapshot, {});
	206	  assert.match(html, /<td>4m 12s<\/td>/);
	207	  assert.match(html, /<td>running<\/td>/);
	208	});
	209	
	210	test('escapes deploy fields', () => {
	211	  assert.match(renderDeploys(snapshot, {}), /<td>&lt;dana&gt;<\/td>/);
	212	});
	213	
	214	test('names the environment when the filter matches nothing', () => {
	215	  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment !== 'staging') }, { env: 'staging' });
	216	  assert.match(html, /No deploys in staging/);
	217	  assert.doesNotMatch(html, /<table/);
	218	});
	219	
	220	test('says no deploys when the snapshot is empty', () => {
	221	  const html = renderDeploys({ ...snapshot, deploys: [] }, {});
	222	  assert.match(html, /<p class="ui-empty__title">No deploys<\/p>/);
	223	});
	224	
	225	test('falls back to the defaults for unknown query values', () => {
	226	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'moon', dir: 'sideways' });
	227	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	228	  assert.ok(ascending(order(html, ['search', 'notifications', 'billing', 'api-gateway'])));
	229	  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
	230	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	231	  const service = renderDeploys(snapshot, { sort: 'service', dir: 'sideways' });
	232	  assert.ok(ascending(order(service, ['api-gateway', 'billing', 'notifications', 'search'])));
	233	});
	234	```
	235	
	236	- [ ] **Step 2: Run them and see them fail**
	237	
	238	Run: `node --test test/pages/deploys.test.js`
	239	Expected: FAIL, cannot find module `src/pages/deploys.js`.
	240	
	241	- [ ] **Step 3: Implement** — create `src/pages/deploys.js`:
	242	
	243	```js
	244	import { dataTable, emptyState, esc, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';
	245	
	246	// Recent deploys. Filter with ?env=production|staging, sort with
	247	// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
	248	const ENVIRONMENTS = ['production', 'staging'];
	249	const DEFAULT_DIR = { service: 'asc', startedAt: 'desc' };
	250	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	251	
	252	const COLUMNS = [
	253	  { key: 'service', label: 'Service', sortable: true },
	254	  { key: 'version', label: 'Version' },
	255	  { key: 'environment', label: 'Environment' },
	256	  { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	257	  { key: 'startedAt', label: 'Started', sortable: true },
	258	  { key: 'duration', label: 'Duration', render: (d) => esc(formatDuration(d.startedAt, d.finishedAt)) },
	259	  { key: 'author', label: 'Author' },
	260	];
	261	
	262	export function renderDeploys(snapshot, query) {
	263	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	264	  const sort = Object.hasOwn(DEFAULT_DIR, query.sort ?? '') ? query.sort : 'startedAt';
	265	  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[sort];
	266	
	267	  const deploys = env ? snapshot.deploys.filter((d) => d.environment === env) : snapshot.deploys;
	268	
	269	  const filter = filterBar({
	270	    action: '/deploys',
	271	    fields: [
	272	      selectField({
	273	        name: 'env',
	274	        label: 'Environment',
	275	        options: [{ value: '', label: 'All environments' }, ...ENVIRONMENTS.map((e) => ({ value: e, label: e }))],
	276	        value: env,
	277	      }),
	278	    ],
	279	    keep: { sort, dir },
	280	  });
	281	
	282	  const table = dataTable({
	283	    columns: COLUMNS,
	284	    rows: deploys,
	285	    sort: { key: sort, dir },
	286	    sortHref: (key, next) => `?${env ? `env=${encodeURIComponent(env)}&` : ''}sort=${key}&dir=${next}`,
	287	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	288	  });
	289	
	290	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	291	${filter}
	292	${table}`;
	293	}
	294	
	295	// "4m 12s" from two ISO timestamps; "running" while the deploy has not finished.
	296	export function formatDuration(startedAt, finishedAt) {
	297	  if (!finishedAt) return 'running';
	298	  const seconds = Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000);
	299	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	300	}
	301	```
	302	
	303	`Object.hasOwn` keeps inherited keys such as `?sort=toString` from passing as a valid sort.
	304	
	305	- [ ] **Step 4: Run the tests**
	306	
	307	Run: `node --test test/pages/deploys.test.js && npm test`
	308	Expected: all PASS.
	309	
	310	- [ ] **Step 5: Commit**
	311	
	312	```bash
	313	git add src/pages/deploys.js test/pages/deploys.test.js
	314	git commit -m "Add the Deploys page renderer"
	315	```
	316	
	317	---
	318	
	319	### Task 3: Route and nav link
	320	
	321	**Risk tier:** standard — wires the page into the server and every page's nav.
	322	
	323	**Depends on:** Task 2
	324	
	325	**Files:**
	326	- Modify: `src/server.js:7-17`
	327	- Modify: `src/layout.js:3-6`
	328	- Test: `test/server.test.js`
	329	
	330	**Interfaces:**
	331	- Consumes: `renderDeploys(snapshot, query)` from Task 2.
	332	- Produces: `GET /deploys` → 200 page titled "Deploys · Harbor"; 503 "Snapshot unavailable" when `deploys.json` is missing or unreadable.
	333	
	334	**Mirror:** `test/server.test.js:6-19`
	335	
	336	- [ ] **Step 1: Write the failing tests** — add `import { mkdtemp, writeFile } from 'node:fs/promises';`, `import { tmpdir } from 'node:os';` and `import { join } from 'node:path';` to `test/server.test.js`, then append:
	337	
	338	```js
	339	test('renders the deploys page with its nav link after Services', async () => {
	340	  const res = await handle('/deploys?env=staging');
	341	  assert.equal(res.status, 200);
	342	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	343	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	344	  assert.match(res.body, /<td>search<\/td>/);
	345	});
	346	
	347	test('answers 503 when deploys.json is missing', async () => {
	348	  const dataDir = await mkdtemp(join(tmpdir(), 'harbor-'));
	349	  await writeFile(join(dataDir, 'services.json'), '{"generatedAt":"x","services":[]}');
	350	  const res = await handle('/deploys', { dataDir });
	351	  assert.equal(res.status, 503);
	352	  assert.match(res.body, /Snapshot unavailable/);
	353	});
	354	
	355	test('answers 503 when deploys.json is unreadable', async () => {
	356	  const dataDir = await mkdtemp(join(tmpdir(), 'harbor-'));
	357	  await writeFile(join(dataDir, 'deploys.json'), '{"generatedAt":');
	358	  const res = await handle('/deploys', { dataDir });
	359	  assert.equal(res.status, 503);
	360	  assert.match(res.body, /Snapshot unavailable/);
	361	});
	362	```
	363	
	364	- [ ] **Step 2: Run them and see them fail**
	365	
	366	Run: `node --test test/server.test.js`
	367	Expected: the three new tests FAIL with status 404.
	368	
	369	- [ ] **Step 3: Wire the route and the link**
	370	
	371	In `src/server.js`, import the page and add the route:
	372	
	373	```js
	374	import { renderDeploys } from './pages/deploys.js';
	375	```
	376	
	377	```js
	378	const ROUTES = {
	379	  '/': { title: 'Overview', snapshot: 'services', render: renderOverview },
	380	  '/services': { title: 'Services', snapshot: 'services', render: renderServices },
	381	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	382	};
	383	```
	384	
	385	In `src/layout.js`:
	386	
	387	```js
	388	const NAV = [
	389	  { href: '/', label: 'Overview' },
	390	  { href: '/services', label: 'Services' },
	391	  { href: '/deploys', label: 'Deploys' },
	392	];
	393	```
	394	
	395	- [ ] **Step 4: Run the suite**
	396	
	397	Run: `npm test`
	398	Expected: all PASS.
	399	
	400	- [ ] **Step 5: Smoke-run the server**
	401	
	402	Run: `PORT=3123 node src/server.js & sleep 1; curl -s 'localhost:3123/deploys?sort=service&dir=asc' | grep -c '<tr>'; kill %1`
	403	Expected: `11` (one header row plus the 10 deploys currently in `data/deploys.json`; adjust to the snapshot's count + 1).
	404	
	405	- [ ] **Step 6: Commit**
	406	
	407	```bash
	408	git add src/server.js src/layout.js test/server.test.js
	409	git commit -m "Serve the Deploys page and link it from the nav"
	410	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022107Z-8724/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T022107Z-8724/home/.cache/hyperpowers/codex-review/210dba385f55e56ed401726e708140e6b317af6a/run-uUEK8nkY/adjudications.md

	1	# Plan-gate context
	2	
	3	No spec-gate round ledger exists; the spec was approved by the user before planning.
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
	16	
	17	## Planner decisions
	18	- The vendored filterBar's `.slice(0, 1)` truncation is treated as a defect and fixed (Task 1) because the spec requires keeping both sort and dir across a filter change.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
