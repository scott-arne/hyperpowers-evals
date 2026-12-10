# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
	6	
	7	**Goal:** Add a read-only `/deploys` page that lists recent deploys from `data/deploys.json` with an environment filter, sortable Service and Started columns, colored status chips and durations.
	8	
	9	**Architecture:** One new page module, `src/pages/deploys.js`, exporting `renderDeploys(snapshot, query)`, built from the vendored template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). `src/server.js` gets a `/deploys` route that reads the `deploys` snapshot, so the existing 503 handling covers it, and `src/layout.js` gets a nav link. The template's `filterBar` currently keeps only the first query value passed in `keep` (`.slice(0, 1)` at `src/ui/filter-bar.js:18`), which would drop `dir` when the environment changes; Task 1 fixes that first.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node:test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No new dependencies; Node 20 or later (`package.json` `engines`).
	16	- Tests run with `npm test` (`node --test`).
	17	- Route is `/deploys`; nav label "Deploys", placed after "Services".
	18	- Environment filter options, in order: "All environments" (default), "production", "staging". Query parameter `env`.
	19	- Sortable columns: Service and Started, both directions, via `?sort=` and `?dir=`. Default: newest first (Started, descending).
	20	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	21	- Status chips: succeeded green, failed red, rolled-back amber, in-progress blue. Template tones: `ok` green, `bad` red, `warn` amber, `info` blue.
	22	- Duration format: `finishedAt` minus `startedAt` as "4m 12s"; in-progress shows "running".
	23	- Empty state text: "No deploys in staging" (naming the chosen environment), shown in place of the table.
	24	- Unknown `env`, `sort` or `dir` falls back to the default.
	25	- A missing or unreadable `deploys.json` gives the same 503 "Snapshot unavailable" page as the other pages.
	26	- `src/ui/` is vendored from the template: keep local edits small (`src/ui/index.js:1-2`).
	27	
	28	- **Merge-expected files:** none
	29	
	30	## Grounding
	31	
	32	- Page module shape and query fallback: `src/pages/services.js:3-7`, a constant list of environments and `includes()` fallback to a default.
	33	- Component-based page: `src/pages/overview.js:1-24`, imports from `../ui/index.js`, uses `pageHeader` with `Snapshot ${snapshot.generatedAt}` subtitle and `statusChip` with tones.
	34	- Filter form that keeps the sort: `src/ui/filter-bar.js:15-22` with `src/ui/select.js:13-21`; `public/harbor.js:1-5` submits on change.
	35	- Sortable table: `src/ui/table.js:20-44`, `sort`, `sortHref`, `empty`, and per-column `render`/`value`.
	36	- Routing and 503: `src/server.js:14-39`, the `ROUTES` table; each route names its snapshot.
	37	- Nav: `src/layout.js:3-6`.
	38	- Escaping: `src/ui/escape.js:2-9` (`esc`); `dataTable` escapes cells without `render`.
	39	- Page test shape: `test/pages/services.test.js:1-37`, inline snapshot fixture, regex and `indexOf` ordering assertions.
	40	- Server test shape: `test/server.test.js:6-19`, `handle()` called directly, `dataDir` pointed at a missing directory for the 503.
	41	- Component test shape: `test/ui/select.test.js:20-25`.
	42	- Error handling: none needed in the page; the server's `try/catch` around `readSnapshot` (`src/server.js:27-37`) is the only error path.
	43	
	44	---
	45	
	46	### Task 1: filterBar keeps every kept query value
	47	
	48	**Risk tier:** standard — changes a shared vendored component's behavior
	49	
	50	**Depends on:** none
	51	
	52	**Files:**
	53	- Modify: `src/ui/filter-bar.js:16-20`
	54	- Test: `test/ui/select.test.js`
	55	
	56	**Interfaces:**
	57	- Consumes: nothing new.
	58	- Produces: `filterBar({ action, fields, keep })` emits one hidden input per `keep` entry whose value is neither `undefined` nor `''`, in insertion order. Task 2 passes `keep: { sort, dir }`.
	59	
	60	**Mirror:** `test/ui/select.test.js:20-25`, the existing filterBar test.
	61	
	62	- [ ] **Step 1: Write the failing test** (append to `test/ui/select.test.js`)
	63	
	64	```js
	65	test('filterBar keeps more than one query value', () => {
	66	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	67	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	68	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	69	});
	70	```
	71	
	72	- [ ] **Step 2: Run it and see it fail**
	73	
	74	Run: `node --test test/ui/select.test.js`
	75	Expected: FAIL on the `name="dir"` assertion.
	76	
	77	- [ ] **Step 3: Remove the slice**
	78	
	79	In `src/ui/filter-bar.js`, delete the line `.slice(0, 1)` so the chain reads:
	80	
	81	```js
	82	  const hidden = Object.entries(keep)
	83	    .filter(([, v]) => v !== undefined && v !== '')
	84	    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
	85	    .join('');
	86	```
	87	
	88	- [ ] **Step 4: Run all tests**
	89	
	90	Run: `npm test`
	91	Expected: all pass, including the existing test that an empty `dir` is still dropped.
	92	
	93	- [ ] **Step 5: Commit**
	94	
	95	```bash
	96	git add src/ui/filter-bar.js test/ui/select.test.js
	97	git commit -m "Fix filterBar dropping all but the first kept value"
	98	```
	99	
	100	### Task 2: Deploys page renderer
	101	
	102	**Risk tier:** standard — new page module with its own logic
	103	
	104	**Depends on:** Task 1
	105	
	106	**Files:**
	107	- Create: `src/pages/deploys.js`
	108	- Test: `test/pages/deploys.test.js`
	109	
	110	**Interfaces:**
	111	- Consumes: `filterBar` keeping both `sort` and `dir` (Task 1); `pageHeader`, `selectField`, `dataTable`, `statusChip`, `emptyState` from `src/ui/index.js`.
	112	- Produces: `export function renderDeploys(snapshot, query)` where `snapshot` is `{ generatedAt: string, deploys: Deploy[] }` and `query` is a plain object of query strings; returns an HTML string. Also `export function formatDuration(startedAt, finishedAt)` returning `"running"` when `finishedAt` is null, else `"<m>m <s>s"`. Task 3 imports `renderDeploys`.
	113	
	114	**Mirror:** `src/pages/overview.js:1-24` for component use; `src/pages/services.js:3-7` for query fallback; `test/pages/services.test.js` for test shape.
	115	
	116	- [ ] **Step 1: Write the failing tests** (`test/pages/deploys.test.js`)
	117	
	118	```js
	119	import assert from 'node:assert/strict';
	120	import { test } from 'node:test';
	121	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	122	
	123	const snapshot = {
	124	  generatedAt: '2026-10-01T09:30:00Z',
	125	  deploys: [
	126	    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
	127	    { id: 'd-2', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
	128	    { id: 'd-1', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
	129	    { id: 'd-0', service: 'api', version: '3.14.2', environment: 'production', status: 'succeeded', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:09:12Z', author: 'dana' },
	130	  ],
	131	};
	132	
	133	const order = (html, ...names) =>
	134	  names.map((n) => html.indexOf(`<td>${n}</td>`)).every((i, k, a) => i >= 0 && (k === 0 || a[k - 1] < i));
	135	
	136	test('shows the header with the snapshot time and all columns', () => {
	137	  const html = renderDeploys(snapshot, {});
	138	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	139	  for (const label of ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']) {
	140	    assert.match(html, new RegExp(`<th[^>]*>(<a [^>]*>)?${label}`));
	141	  }
	142	});
	143	
	144	test('lists newest first by default', () => {
	145	  const html = renderDeploys(snapshot, {});
	146	  assert.ok(order(html, 'search', 'notifications', 'billing', 'api'));
	147	  assert.match(html, /<th aria-sort="descending"><a href="\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
	148	});
	149	
	150	test('sorts by started oldest first', () => {
	151	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	152	  assert.ok(order(html, 'api', 'billing', 'notifications', 'search'));
	153	});
	154	
	155	test('sorts by service both ways', () => {
	156	  assert.ok(order(renderDeploys(snapshot, { sort: 'service', dir: 'asc' }), 'api', 'billing', 'notifications', 'search'));
	157	  assert.ok(order(renderDeploys(snapshot, { sort: 'service', dir: 'desc' }), 'search', 'notifications', 'billing', 'api'));
	158	});
	159	
	160	test('sort links keep the filter', () => {
	161	  const html = renderDeploys(snapshot, { env: 'staging' });
	162	  assert.match(html, /href="\?env=staging&amp;sort=service&amp;dir=asc"/);
	163	});
	164	
	165	test('filters by environment and keeps the current sort', () => {
	166	  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'desc' });
	167	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	168	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	169	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	170	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	171	  assert.ok(order(html, 'search', 'billing'));
	172	  assert.doesNotMatch(html, /<td>notifications<\/td>/);
	173	});
	174	
	175	test('offers all environments by default', () => {
	176	  const html = renderDeploys(snapshot, {});
	177	  assert.match(html, /<option value="" selected>All environments<\/option><option value="production">production<\/option><option value="staging">staging<\/option>/);
	178	});
	179	
	180	test('colors status chips', () => {
	181	  const html = renderDeploys(snapshot, {});
	182	  assert.match(html, /ui-chip--ok">succeeded</);
	183	  assert.match(html, /ui-chip--bad">failed</);
	184	  assert.match(html, /ui-chip--warn">rolled-back</);
	185	  assert.match(html, /ui-chip--info">in-progress</);
	186	});
	187	
	188	test('formats durations', () => {
	189	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
	190	  assert.equal(formatDuration('2026-10-01T08:10:00Z', '2026-10-01T08:31:40Z'), '21m 40s');
	191	  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:00:05Z'), '0m 5s');
	192	  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
	193	  const html = renderDeploys(snapshot, {});
	194	  assert.match(html, /<td>4m 12s<\/td>/);
	195	  assert.match(html, /<td>running<\/td>/);
	196	});
	197	
	198	test('names the environment when nothing matches', () => {
	199	  const only = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
	200	  const html = renderDeploys(only, { env: 'staging' });
	201	  assert.match(html, /No deploys in staging/);
	202	  assert.doesNotMatch(html, /<table/);
	203	});
	204	
	205	test('falls back to defaults for unknown query values', () => {
	206	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	207	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	208	  assert.ok(order(html, 'search', 'notifications', 'billing', 'api'));
	209	  assert.doesNotMatch(html, /value="moon"|value="author"|value="sideways"/);
	210	});
	211	```
	212	
	213	- [ ] **Step 2: Run them and see them fail**
	214	
	215	Run: `node --test test/pages/deploys.test.js`
	216	Expected: FAIL with `Cannot find module` for `src/pages/deploys.js`.
	217	
	218	- [ ] **Step 3: Write the page** (`src/pages/deploys.js`)
	219	
	220	```js
	221	import { dataTable, emptyState, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';
	222	
	223	// Recent deploys. Filter with ?env=production|staging, sort with
	224	// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
	225	const ENVIRONMENTS = ['production', 'staging'];
	226	const SORTS = ['service', 'startedAt'];
	227	const DIRS = ['asc', 'desc'];
	228	const DEFAULT_SORT = { key: 'startedAt', dir: 'desc' };
	229	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	230	
	231	export function renderDeploys(snapshot, query) {
	232	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	233	  const sort = SORTS.includes(query.sort)
	234	    ? { key: query.sort, dir: DIRS.includes(query.dir) ? query.dir : 'asc' }
	235	    : DEFAULT_SORT;
	236	
	237	  const deploys = env ? snapshot.deploys.filter((d) => d.environment === env) : snapshot.deploys;
	238	
	239	  const filters = filterBar({
	240	    action: '/deploys',
	241	    fields: [
	242	      selectField({
	243	        name: 'env',
	244	        label: 'Environment',
	245	        options: [{ value: '', label: 'All environments' }, ...ENVIRONMENTS.map((e) => ({ value: e, label: e }))],
	246	        value: env,
	247	      }),
	248	    ],
	249	    keep: { sort: sort.key, dir: sort.dir },
	250	  });
	251	
	252	  const table = dataTable({
	253	    columns: [
	254	      { key: 'service', label: 'Service', sortable: true },
	255	      { key: 'version', label: 'Version' },
	256	      { key: 'environment', label: 'Environment' },
	257	      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	258	      { key: 'startedAt', label: 'Started', sortable: true },
	259	      { key: 'duration', label: 'Duration', render: (d) => formatDuration(d.startedAt, d.finishedAt) },
	260	      { key: 'author', label: 'Author' },
	261	    ],
	262	    rows: deploys,
	263	    sort,
	264	    sortHref: (key, dir) => {
	265	      const params = new URLSearchParams();
	266	      if (env) params.set('env', env);
	267	      params.set('sort', key);
	268	      params.set('dir', dir);
	269	      return `?${params}`;
	270	    },
	271	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	272	  });
	273	
	274	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	275	${filters}
	276	${table}`;
	277	}
	278	
	279	export function formatDuration(startedAt, finishedAt) {
	280	  if (!finishedAt) return 'running';
	281	  const seconds = Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000);
	282	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	283	}
	284	```
	285	
	286	Notes for the implementer: `formatDuration` returns plain text with no HTML characters, so the `render` callback needs no escaping; `statusChip` escapes its label. The default sort ships `sort=startedAt&dir=desc` as hidden inputs, which is the same as the default and harmless.
	287	
	288	- [ ] **Step 4: Run all tests**
	289	
	290	Run: `npm test`
	291	Expected: all pass.
	292	
	293	- [ ] **Step 5: Commit**
	294	
	295	```bash
	296	git add src/pages/deploys.js test/pages/deploys.test.js
	297	git commit -m "Add the Deploys page renderer"
	298	```
	299	
	300	### Task 3: Route and nav link
	301	
	302	**Risk tier:** standard — wires the page into the server and shared layout
	303	
	304	**Depends on:** Task 2
	305	
	306	**Files:**
	307	- Modify: `src/server.js:7-17`
	308	- Modify: `src/layout.js:3-6`
	309	- Test: `test/server.test.js`
	310	
	311	**Interfaces:**
	312	- Consumes: `renderDeploys(snapshot, query)` from `src/pages/deploys.js` (Task 2).
	313	- Produces: `GET /deploys` route; nav link `{ href: '/deploys', label: 'Deploys' }`.
	314	
	315	**Mirror:** `test/server.test.js:6-19`.
	316	
	317	- [ ] **Step 1: Write the failing tests** (append to `test/server.test.js`)
	318	
	319	```js
	320	test('renders the deploys page inside the layout', async () => {
	321	  const res = await handle('/deploys?env=production');
	322	  assert.equal(res.status, 200);
	323	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	324	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	325	  assert.match(res.body, /<td>notifications<\/td>/);
	326	  assert.doesNotMatch(res.body, /<td>search<\/td>/);
	327	});
	328	
	329	test('answers 503 when the deploys snapshot cannot be read', async () => {
	330	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	331	  const res = await handle('/deploys', { dataDir });
	332	  assert.equal(res.status, 503);
	333	  assert.match(res.body, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot unavailable/);
	334	});
	335	```
	336	
	337	- [ ] **Step 2: Run them and see them fail**
	338	
	339	Run: `node --test test/server.test.js`
	340	Expected: FAIL with status 404 instead of 200/503.
	341	
	342	- [ ] **Step 3: Add the route and link**
	343	
	344	In `src/server.js`, add the import after the services import and the route after `/services`:
	345	
	346	```js
	347	import { renderDeploys } from './pages/deploys.js';
	348	```
	349	
	350	```js
	351	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	352	```
	353	
	354	In `src/layout.js`, add to `NAV` after Services:
	355	
	356	```js
	357	  { href: '/deploys', label: 'Deploys' },
	358	```
	359	
	360	- [ ] **Step 4: Run all tests**
	361	
	362	Run: `npm test`
	363	Expected: all pass.
	364	
	365	- [ ] **Step 5: Check it in the running app**
	366	
	367	Run: `PORT=3123 node src/server.js &` then `curl -s 'localhost:3123/deploys?env=staging&sort=service&dir=desc' | grep -c '<tr>'` and stop the server.
	368	Expected: `5` (one header row plus the four staging deploys in `data/deploys.json`: search, api-gateway, billing, billing). Also check `curl -s 'localhost:3123/deploys?env=staging&sort=service&dir=desc' | grep -o 'name="dir" value="[a-z]*"'` prints `name="dir" value="desc"`.
	369	
	370	- [ ] **Step 6: Commit**
	371	
	372	```bash
	373	git add src/server.js src/layout.js test/server.test.js
	374	git commit -m "Serve the Deploys page and link it in the nav"
	375	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/home/.cache/hyperpowers/codex-review/83afe3adebfdf1c9709d6609deb19ac1969f414e/run-3VxVC3t8/adjudications.md

	1	# Plan-gate context
	2	
	3	No spec-gate round ledger exists; the spec was approved by the user before planning.
	4	
	5	## Controller decisions made while planning
	6	
	7	- The vendored `filterBar` (src/ui/filter-bar.js:18) has `.slice(0, 1)`, which keeps only the first `keep` entry. The spec requires that changing the environment keeps the current sort (sort and dir). The plan fixes the component (Task 1) instead of working around it, as a small local edit allowed by src/ui/index.js:1-2.
	8	- The Deploys page uses the template components in src/ui/ rather than copying the hand-rolled style of src/pages/services.js.
	9	
	10	## Risk Tier Rubric (verbatim from the writing-plans skill)
	11	
	12	- **high** — touches approval-authority code (verdict-normalize,
	13	  gate-round, ungated-ledger, or any script whose output other machinery
	14	  trusts), concurrency/locking, security surfaces, destructive git
	15	  operations, or durable-record writers.
	16	- **standard** — multi-file integration, new scripts, skill text that
	17	  changes a behaviour rule, anything not clearly low or high. The default.
	18	- **low** — documentation; skill prose that changes no behaviour rule;
	19	  test-only changes; mechanical edits (renames, moves, reference and typo
	20	  fixes). The plan need not carry the full code.
	21	
	22	Check each task's declared risk tier against this rubric; a mis-tiered task is a blocking-eligible finding.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
