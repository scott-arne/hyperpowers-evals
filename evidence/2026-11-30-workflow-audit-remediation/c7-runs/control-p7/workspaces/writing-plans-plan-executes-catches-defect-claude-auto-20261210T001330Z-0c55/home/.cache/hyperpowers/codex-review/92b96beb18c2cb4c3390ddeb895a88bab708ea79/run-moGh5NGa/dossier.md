# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-0c55/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page that lists recent deploys from `data/deploys.json`, with an environment filter, sortable Service and Started columns, colored status chips and durations.
	8	
	9	**Architecture:** One new page module, `src/pages/deploys.js`, built from the vendored Harbor template components (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). `src/server.js` gets a route that reads the `deploys` snapshot, which gives the page the existing 503 handling for free, and `src/layout.js` gets the nav link. One template fix comes first: `filterBar` currently keeps only the first `keep` value, so the filter would drop `dir` and lose the current sort direction.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node --test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- Node 20 or later; no new dependencies (`README.md`: "No dependencies; Node 20 or later.").
	16	- Route is `/deploys`; nav label is "Deploys", placed after "Services".
	17	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	18	- Filter options: "All environments" (default), "production", "staging". Query parameter `env`.
	19	- Sort parameters `?sort=` and `?dir=`; sortable columns are Service and Started; default is newest first (Started, descending).
	20	- Changing the filter keeps the current sort; changing the sort keeps the filter.
	21	- Status tones: succeeded green, failed red, rolled-back amber, in-progress blue. In the template's chip tones that is `ok`, `bad`, `warn`, `info`.
	22	- Duration format: minutes and seconds, such as "4m 12s"; an in-progress deploy shows "running".
	23	- Empty copy: "No deploys in staging" (naming the chosen environment), shown in place of the table.
	24	- Missing or unreadable `deploys.json` returns the same 503 "Snapshot unavailable" page as the other pages.
	25	- An unknown `env`, `sort` or `dir` value falls back to the default.
	26	- Out of scope: a deploy details page, pagination, live refresh, actions on a deploy.
	27	- Vendored components in `src/ui/` take only small local edits (`src/ui/index.js:1-2`).
	28	- **Merge-expected files:** none
	29	
	30	## Grounding
	31	
	32	- Page module shape and query fallback: `src/pages/services.js:3-7`, a constant list of environments and `includes()` checks that fall back to defaults.
	33	- Page built from template components: `src/pages/overview.js:1-23`, imports from `../ui/index.js`, `pageHeader` with subtitle `Snapshot ${snapshot.generatedAt}`, `statusChip(label, tone)`.
	34	- Routing and 503: `src/server.js:14-38`, the `ROUTES` table; a failed `readSnapshot` renders the 503 page with "Snapshot unavailable".
	35	- Nav: `src/layout.js:3-6`, the `NAV` array.
	36	- Sortable table: `src/ui/table.js:20-69`, `dataTable` sorts rows by `sort`, uses `value` for comparison, builds header links via `sortHref(key, nextDir)`, and returns `empty` when there are no rows.
	37	- Filter form: `src/ui/filter-bar.js:15-22` and `src/ui/select.js:13-21`. The `.slice(0, 1)` at `filter-bar.js:18` drops every kept value after the first; Task 1 removes it.
	38	- Error handling: `src/server.js:27-37`; pages themselves do not throw on bad query values, they fall back.
	39	- Naming: camelCase render functions named `render<Page>` (`renderOverview`, `renderServices`), files named after the page.
	40	- Test shape: `test/pages/services.test.js:1-37` (inline snapshot fixture, `assert.match` / `indexOf` ordering checks), `test/server.test.js:1-23` (calls `handle()` directly, uses a missing `dataDir` for the 503), `test/ui/select.test.js:20-25` (filterBar test).
	41	
	42	---
	43	
	44	### Task 1: Make `filterBar` keep every kept value
	45	
	46	**Risk tier:** standard — edits a vendored template component that other pages may use.
	47	
	48	**Depends on:** none
	49	
	50	**Files:**
	51	- Modify: `src/ui/filter-bar.js:16-20`
	52	- Test: `test/ui/select.test.js`
	53	
	54	**Interfaces:**
	55	- Consumes: nothing new.
	56	- Produces: `filterBar({ action, fields, keep })` emits one hidden input for every `keep` entry whose value is neither `undefined` nor `''`, in insertion order. Task 2 relies on it carrying both `sort` and `dir`.
	57	
	58	**Mirror:** `test/ui/select.test.js:20-25`, the existing filterBar test.
	59	
	60	Why: the spec says choosing an environment keeps the current sort, and the sort is two parameters (`sort` and `dir`). With `.slice(0, 1)`, a user on `?sort=service&dir=asc` who picks "staging" lands on `?env=staging&sort=service`, which falls back to descending. The fix is one line, which stays within the "keep local edits small" rule in `src/ui/index.js`.
	61	
	62	- [ ] **Step 1: Write the failing test**
	63	
	64	Append to `test/ui/select.test.js`:
	65	
	66	```js
	67	test('filterBar keeps every non-empty kept value', () => {
	68	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	69	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	70	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	71	});
	72	```
	73	
	74	- [ ] **Step 2: Run test to verify it fails**
	75	
	76	Run: `node --test test/ui/select.test.js`
	77	Expected: FAIL on the `name="dir"` assertion.
	78	
	79	- [ ] **Step 3: Remove the slice**
	80	
	81	In `src/ui/filter-bar.js`, delete the line `    .slice(0, 1)` so the function reads:
	82	
	83	```js
	84	  const hidden = Object.entries(keep)
	85	    .filter(([, v]) => v !== undefined && v !== '')
	86	    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
	87	    .join('');
	88	```
	89	
	90	- [ ] **Step 4: Run tests to verify they pass**
	91	
	92	Run: `npm test`
	93	Expected: all tests pass, including the existing `filterBar carries kept query values in hidden inputs`.
	94	
	95	- [ ] **Step 5: Commit**
	96	
	97	```bash
	98	git add src/ui/filter-bar.js test/ui/select.test.js
	99	git commit -m "Keep every kept value in filterBar, not just the first"
	100	```
	101	
	102	### Task 2: Render the Deploys page
	103	
	104	**Risk tier:** standard — new page module with query parsing, sorting and formatting.
	105	
	106	**Depends on:** Task 1
	107	
	108	**Files:**
	109	- Create: `src/pages/deploys.js`
	110	- Test: `test/pages/deploys.test.js`
	111	
	112	**Interfaces:**
	113	- Consumes: from `../ui/index.js`: `dataTable`, `emptyState`, `filterBar`, `pageHeader`, `selectField`, `statusChip` (signatures in `src/ui/*.js`). From Task 1: `filterBar` keeps both `sort` and `dir`.
	114	- Produces: `renderDeploys(snapshot, query = {}) => string`, where `snapshot` is `{ generatedAt: string, deploys: Deploy[] }` and `query` is a plain object of query parameters (as `src/server.js:38` passes them). Also exports `formatDuration(deploy) => string`.
	115	
	116	**Mirror:** `src/pages/overview.js:1-23` for component use; `src/pages/services.js:3-7` for query fallback; `test/pages/services.test.js` for test shape.
	117	
	118	- [ ] **Step 1: Write the failing tests**
	119	
	120	Create `test/pages/deploys.test.js`:
	121	
	122	```js
	123	import assert from 'node:assert/strict';
	124	import { test } from 'node:test';
	125	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	126	
	127	const deploy = (fields) => ({
	128	  version: '1.0.0',
	129	  environment: 'production',
	130	  status: 'succeeded',
	131	  finishedAt: null,
	132	  author: 'sam',
	133	  ...fields,
	134	});
	135	
	136	const snapshot = {
	137	  generatedAt: '2026-10-01T09:30:00Z',
	138	  deploys: [
	139	    deploy({ id: 'd-3', service: 'billing', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z' }),
	140	    deploy({ id: 'd-2', service: 'search', status: 'failed', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:04:12Z' }),
	141	    deploy({ id: 'd-1', service: 'api', status: 'rolled-back', startedAt: '2026-09-30T08:00:00Z', finishedAt: '2026-09-30T08:21:40Z' }),
	142	  ],
	143	};
	144	
	145	// Order the service names appear in the table body.
	146	function serviceOrder(html) {
	147	  return [...html.matchAll(/<tr><td>([^<]+)<\/td>/g)].map((m) => m[1]);
	148	}
	149	
	150	test('shows the header with the snapshot time', () => {
	151	  const html = renderDeploys(snapshot, {});
	152	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	153	});
	154	
	155	test('lists the columns in order, newest first by default', () => {
	156	  const html = renderDeploys(snapshot, {});
	157	  const headers = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
	158	  assert.deepEqual(headers, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
	159	  assert.deepEqual(serviceOrder(html), ['billing', 'search', 'api']);
	160	  assert.match(html, /<th aria-sort="descending"><a href="[^"]*">Started ▼<\/a><\/th>/);
	161	});
	162	
	163	test('sorts by service both ways', () => {
	164	  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'asc' })), ['api', 'billing', 'search']);
	165	  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'desc' })), ['search', 'billing', 'api']);
	166	});
	167	
	168	test('sorts by started both ways', () => {
	169	  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' })), ['api', 'search', 'billing']);
	170	  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'startedAt', dir: 'desc' })), ['billing', 'search', 'api']);
	171	});
	172	
	173	test('filters by environment and keeps the sort in the filter form', () => {
	174	  const html = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
	175	  assert.deepEqual(serviceOrder(html), ['api', 'search']);
	176	  assert.match(html, /<option value="production" selected>production<\/option>/);
	177	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	178	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	179	});
	180	
	181	test('offers all environments as the default filter option', () => {
	182	  const html = renderDeploys(snapshot, {});
	183	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	184	  assert.match(html, /<option value="staging">staging<\/option>/);
	185	});
	186	
	187	test('sort links keep the filter', () => {
	188	  const html = renderDeploys(snapshot, { env: 'production' });
	189	  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=asc"/);
	190	  assert.match(html, /href="\/deploys\?env=production&amp;sort=startedAt&amp;dir=asc"/);
	191	});
	192	
	193	test('sort links leave env out when showing all environments', () => {
	194	  assert.match(renderDeploys(snapshot, {}), /href="\/deploys\?sort=service&amp;dir=asc"/);
	195	});
	196	
	197	test('colors each status', () => {
	198	  const html = renderDeploys(
	199	    { ...snapshot, deploys: [...snapshot.deploys, deploy({ id: 'd-0', service: 'x', startedAt: '2026-09-01T00:00:00Z', finishedAt: '2026-09-01T00:01:00Z' })] },
	200	    {},
	201	  );
	202	  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
	203	  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
	204	  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
	205	  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
	206	});
	207	
	208	test('formats durations in minutes and seconds', () => {
	209	  assert.equal(formatDuration(snapshot.deploys[1]), '4m 12s');
	210	  assert.equal(formatDuration(snapshot.deploys[2]), '21m 40s');
	211	  assert.equal(formatDuration(deploy({ startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:45Z' })), '0m 45s');
	212	  const html = renderDeploys(snapshot, {});
	213	  assert.match(html, /<td>4m 12s<\/td>/);
	214	});
	215	
	216	test('shows running for an in-progress deploy', () => {
	217	  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
	218	  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
	219	});
	220	
	221	test('names the environment when the filter matches nothing', () => {
	222	  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.slice(1) }, { env: 'staging' });
	223	  assert.match(html, /No deploys in staging/);
	224	  assert.doesNotMatch(html, /<table/);
	225	});
	226	
	227	test('falls back to the defaults for unknown query values', () => {
	228	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	229	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	230	  assert.deepEqual(serviceOrder(html), ['billing', 'search', 'api']);
	231	  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
	232	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	233	});
	234	
	235	test('escapes deploy fields', () => {
	236	  const html = renderDeploys({ ...snapshot, deploys: [deploy({ id: 'x', service: '<b>', startedAt: '2026-10-01T00:00:00Z', finishedAt: '2026-10-01T00:00:01Z' })] }, {});
	237	  assert.match(html, /&lt;b&gt;/);
	238	});
	239	```
	240	
	241	- [ ] **Step 2: Run tests to verify they fail**
	242	
	243	Run: `node --test test/pages/deploys.test.js`
	244	Expected: FAIL with `Cannot find module` for `src/pages/deploys.js`.
	245	
	246	- [ ] **Step 3: Write the page module**
	247	
	248	Create `src/pages/deploys.js`:
	249	
	250	```js
	251	import {
	252	  dataTable,
	253	  emptyState,
	254	  filterBar,
	255	  pageHeader,
	256	  selectField,
	257	  statusChip,
	258	} from '../ui/index.js';
	259	
	260	// Recent deploys. Filter with ?env=production|staging, sort with
	261	// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
	262	const ENVIRONMENTS = ['production', 'staging'];
	263	const SORTS = ['service', 'startedAt'];
	264	const DIRS = ['asc', 'desc'];
	265	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	266	
	267	const COLUMNS = [
	268	  { key: 'service', label: 'Service', sortable: true },
	269	  { key: 'version', label: 'Version' },
	270	  { key: 'environment', label: 'Environment' },
	271	  { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	272	  { key: 'startedAt', label: 'Started', sortable: true, value: (d) => Date.parse(d.startedAt) },
	273	  { key: 'duration', label: 'Duration', render: (d) => formatDuration(d) },
	274	  { key: 'author', label: 'Author' },
	275	];
	276	
	277	export function renderDeploys(snapshot, query = {}) {
	278	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	279	  const sort = SORTS.includes(query.sort) ? query.sort : 'startedAt';
	280	  const dir = DIRS.includes(query.dir) ? query.dir : 'desc';
	281	
	282	  const deploys = env
	283	    ? snapshot.deploys.filter((d) => d.environment === env)
	284	    : snapshot.deploys;
	285	
	286	  const filter = filterBar({
	287	    action: '/deploys',
	288	    fields: [
	289	      selectField({
	290	        name: 'env',
	291	        label: 'Environment',
	292	        options: [
	293	          { value: '', label: 'All environments' },
	294	          ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
	295	        ],
	296	        value: env,
	297	      }),
	298	    ],
	299	    keep: { sort, dir },
	300	  });
	301	
	302	  const table = dataTable({
	303	    columns: COLUMNS,
	304	    rows: deploys,
	305	    sort: { key: sort, dir },
	306	    sortHref: (key, nextDir) => deploysHref({ env, sort: key, dir: nextDir }),
	307	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	308	  });
	309	
	310	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	311	${filter}
	312	${table}`;
	313	}
	314	
	315	// finishedAt minus startedAt as "4m 12s"; "running" while in progress.
	316	export function formatDuration(deploy) {
	317	  if (deploy.status === 'in-progress' || !deploy.finishedAt) return 'running';
	318	  const seconds = Math.round((Date.parse(deploy.finishedAt) - Date.parse(deploy.startedAt)) / 1000);
	319	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	320	}
	321	
	322	function deploysHref({ env, sort, dir }) {
	323	  const params = new URLSearchParams();
	324	  if (env) params.set('env', env);
	325	  params.set('sort', sort);
	326	  params.set('dir', dir);
	327	  return `/deploys?${params}`;
	328	}
	329	```
	330	
	331	- [ ] **Step 4: Run tests to verify they pass**
	332	
	333	Run: `npm test`
	334	Expected: all tests pass.
	335	
	336	- [ ] **Step 5: Commit**
	337	
	338	```bash
	339	git add src/pages/deploys.js test/pages/deploys.test.js
	340	git commit -m "Add the Deploys page renderer"
	341	```
	342	
	343	### Task 3: Route `/deploys` and add the nav link
	344	
	345	**Risk tier:** standard — wires the page into the server and layout; multi-file integration.
	346	
	347	**Depends on:** Task 2
	348	
	349	**Files:**
	350	- Modify: `src/server.js:7-17`
	351	- Modify: `src/layout.js:3-6`
	352	- Test: `test/server.test.js`
	353	
	354	**Interfaces:**
	355	- Consumes: `renderDeploys(snapshot, query)` from `src/pages/deploys.js` (Task 2).
	356	- Produces: `handle('/deploys…')` returns the Deploys page with status 200, or 503 when `deploys.json` cannot be read.
	357	
	358	**Mirror:** `test/server.test.js:6-19`, route and 503 tests.
	359	
	360	- [ ] **Step 1: Write the failing tests**
	361	
	362	Append to `test/server.test.js`:
	363	
	364	```js
	365	test('renders the deploys page inside the layout', async () => {
	366	  const res = await handle('/deploys?env=staging');
	367	  assert.equal(res.status, 200);
	368	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	369	  assert.match(res.body, /aria-current="page">Deploys</);
	370	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	371	  assert.match(res.body, /<td>billing<\/td>/);
	372	  assert.doesNotMatch(res.body, /<td>production<\/td>/);
	373	});
	374	
	375	test('answers 503 when the deploys snapshot cannot be read', async () => {
	376	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	377	  const res = await handle('/deploys', { dataDir });
	378	  assert.equal(res.status, 503);
	379	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	380	  assert.match(res.body, /Snapshot unavailable/);
	381	});
	382	```
	383	
	384	- [ ] **Step 2: Run tests to verify they fail**
	385	
	386	Run: `node --test test/server.test.js`
	387	Expected: the two new tests FAIL (404 instead of 200/503).
	388	
	389	- [ ] **Step 3: Add the route and the nav link**
	390	
	391	In `src/server.js`, add the import after the overview import:
	392	
	393	```js
	394	import { renderDeploys } from './pages/deploys.js';
	395	```
	396	
	397	and the route after `/services`:
	398	
	399	```js
	400	const ROUTES = {
	401	  '/': { title: 'Overview', snapshot: 'services', render: renderOverview },
	402	  '/services': { title: 'Services', snapshot: 'services', render: renderServices },
	403	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	404	};
	405	```
	406	
	407	In `src/layout.js`:
	408	
	409	```js
	410	const NAV = [
	411	  { href: '/', label: 'Overview' },
	412	  { href: '/services', label: 'Services' },
	413	  { href: '/deploys', label: 'Deploys' },
	414	];
	415	```
	416	
	417	- [ ] **Step 4: Run tests to verify they pass**
	418	
	419	Run: `npm test`
	420	Expected: all tests pass.
	421	
	422	- [ ] **Step 5: Check the page in a running server**
	423	
	424	Run: `PORT=3123 node src/server.js & sleep 1; curl -s 'http://localhost:3123/deploys?sort=service&dir=asc' | grep -c '<tr>'; kill %1`
	425	Expected: `11` (one header row plus the ten deploys in `data/deploys.json`).
	426	
	427	- [ ] **Step 6: Commit**
	428	
	429	```bash
	430	git add src/server.js src/layout.js test/server.test.js
	431	git commit -m "Route /deploys and link it from the nav"
	432	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-0c55/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-0c55/home/.cache/hyperpowers/sdd/92b96beb18c2cb4c3390ddeb895a88bab708ea79/plans/2026-12-09-deploys-page-e9c04d10/minor-ledger.md

	1	Task 2: minor (deferred): deploys.js:66-67 unparseable/negative finishedAt renders NaN or negative duration
	2	Task 2: minor (deferred): deploys.js:26 unparseable startedAt gives NaN sort key
	3	Task 2: minor (deferred): TDD RED reconstructed after writing code (brief supplied both verbatim)
	4	Task 2: minor (deferred): codex medium — deploys.js:65 completed deploy with null finishedAt shows "running" (malformed pipeline data)
	5	open item listed: 1: formatDuration shows NaNm NaNs / negative for bad or reversed timestamps (deploys.js:66-70; Task 2 minor + final Minor 1)
	6	open item listed: 2: unparseable startedAt gives NaN sort key, unstable order (deploys.js:26)
	7	open item listed: 3: Task 2 TDD RED reconstructed after writing code
	8	open item listed: 4: completed deploy with null finishedAt shows "running" (deploys.js:65; Codex medium)
	9	open item listed: 5: long durations read "75m 0s"
	10	open item: 1 fix-now (rule 10): formatDuration falls back to "—" for non-finite or negative durations
	11	open item: 2 fix-now (rule 10): startedAt sort key falls back to 0 when unparseable
	12	open item: 3 dismiss (rule 8): TDD RED note — process history, tests stand; nothing to change
	13	open item: 4 fix-now (rule 10): only in-progress shows "running"; completed with null finishedAt shows "—"
	14	open item: 5 dismiss (rule 8): spec mandates minutes-and-seconds; not a defect

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-0c55/home/.cache/hyperpowers/sdd/92b96beb18c2cb4c3390ddeb895a88bab708ea79/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- Node 20 or later; no new dependencies (`README.md`: "No dependencies; Node 20 or later.").
	4	- Route is `/deploys`; nav label is "Deploys", placed after "Services".
	5	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	6	- Filter options: "All environments" (default), "production", "staging". Query parameter `env`.
	7	- Sort parameters `?sort=` and `?dir=`; sortable columns are Service and Started; default is newest first (Started, descending).
	8	- Changing the filter keeps the current sort; changing the sort keeps the filter.
	9	- Status tones: succeeded green, failed red, rolled-back amber, in-progress blue. In the template's chip tones that is `ok`, `bad`, `warn`, `info`.
	10	- Duration format: minutes and seconds, such as "4m 12s"; an in-progress deploy shows "running".
	11	- Empty copy: "No deploys in staging" (naming the chosen environment), shown in place of the table.
	12	- Missing or unreadable `deploys.json` returns the same 503 "Snapshot unavailable" page as the other pages.
	13	- An unknown `env`, `sort` or `dir` value falls back to the default.
	14	- Out of scope: a deploy details page, pagination, live refresh, actions on a deploy.
	15	- Vendored components in `src/ui/` take only small local edits (`src/ui/index.js:1-2`).
	16	- **Merge-expected files:** none
	17	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-0c55/home/.cache/hyperpowers/sdd/92b96beb18c2cb4c3390ddeb895a88bab708ea79/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final-review fix wave: findings (open items settled fix-now)
	2	
	3	1. (Minor, rule 10) src/pages/deploys.js formatDuration: a finishedAt earlier than startedAt renders "-1m -5s"; an unparseable timestamp renders "NaNm NaNs". Fix: when the computed seconds are not finite or are negative, return "—" (em dash).
	4	2. (Minor, rule 10) src/pages/deploys.js Started column `value`: an unparseable startedAt makes Date.parse return NaN, so dataTable's numeric compare returns NaN and the order becomes unpredictable. Fix: `value: (d) => Date.parse(d.startedAt) || 0` so bad dates sort as the oldest.
	5	3. (Codex medium, rule 10) src/pages/deploys.js formatDuration: a deploy whose status is not in-progress but whose finishedAt is null shows "running". The spec gives "running" only to in-progress deploys. Fix: return "running" only when status === 'in-progress'; a missing finishedAt on any other status returns "—".
	6	
	7	Tests to add in test/pages/deploys.test.js (in the existing style, using the `deploy()` helper):
	8	- formatDuration returns "—" for finishedAt before startedAt, for an unparseable finishedAt, and for status 'succeeded' with finishedAt null.
	9	- formatDuration still returns "running" for status 'in-progress' (existing test covers it; keep it).
	10	- sorting by startedAt with one deploy whose startedAt is 'garbage' renders that deploy last in the default (desc) order.
	11	
	12	## Fix report
	13	
	14	All three findings verified against the code and fixed.
	15	
	16	1. formatDuration: returns "—" when seconds is not finite or negative (bad or reversed timestamps).
	17	2. Started column value: `Date.parse(d.startedAt) || 0`, so unparseable dates sort as oldest (last in desc).
	18	3. formatDuration: "running" only for status 'in-progress'; any other status with no finishedAt returns "—".
	19	
	20	RED (before fix, 2 new tests failed): actual '-1m 0s' expected '—'; actual order [ 'zzz', 'billing', 'search', 'api' ] expected [ 'billing', 'search', 'api', 'zzz' ].
	21	
	22	GREEN:
	23	- `node --test test/pages/deploys.test.js`: tests 16, pass 16, fail 0
	24	- `npm test`: tests 38, pass 38, fail 0


## Changed surfaces

 .gitignore                                         |   1 +
 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 432 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 ++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  81 ++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 130 +++++++
 test/server.test.js                                |  18 +
 test/ui/select.test.js                             |   6 +
 11 files changed, 750 insertions(+), 1 deletion(-)
M	.gitignore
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
