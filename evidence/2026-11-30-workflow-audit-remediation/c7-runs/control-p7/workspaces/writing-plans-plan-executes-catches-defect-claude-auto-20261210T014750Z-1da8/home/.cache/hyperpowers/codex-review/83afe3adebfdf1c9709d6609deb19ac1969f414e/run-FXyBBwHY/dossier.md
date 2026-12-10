# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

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
	211	
	212	test('falls back to the default direction for an unknown dir alone', () => {
	213	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'sideways' });
	214	  assert.ok(order(html, 'search', 'notifications', 'billing', 'api'));
	215	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	216	});
	217	
	218	test('falls back to the default sort for an unknown sort alone', () => {
	219	  const html = renderDeploys(snapshot, { sort: 'author', dir: 'asc' });
	220	  assert.ok(order(html, 'api', 'billing', 'notifications', 'search'));
	221	  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
	222	});
	223	```
	224	
	225	- [ ] **Step 2: Run them and see them fail**
	226	
	227	Run: `node --test test/pages/deploys.test.js`
	228	Expected: FAIL with `Cannot find module` for `src/pages/deploys.js`.
	229	
	230	- [ ] **Step 3: Write the page** (`src/pages/deploys.js`)
	231	
	232	```js
	233	import { dataTable, emptyState, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';
	234	
	235	// Recent deploys. Filter with ?env=production|staging, sort with
	236	// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
	237	const ENVIRONMENTS = ['production', 'staging'];
	238	const SORTS = ['service', 'startedAt'];
	239	const DIRS = ['asc', 'desc'];
	240	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	241	
	242	export function renderDeploys(snapshot, query) {
	243	  // Each parameter falls back to its own default on its own.
	244	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	245	  const sort = {
	246	    key: SORTS.includes(query.sort) ? query.sort : 'startedAt',
	247	    dir: DIRS.includes(query.dir) ? query.dir : 'desc',
	248	  };
	249	
	250	  const deploys = env ? snapshot.deploys.filter((d) => d.environment === env) : snapshot.deploys;
	251	
	252	  const filters = filterBar({
	253	    action: '/deploys',
	254	    fields: [
	255	      selectField({
	256	        name: 'env',
	257	        label: 'Environment',
	258	        options: [{ value: '', label: 'All environments' }, ...ENVIRONMENTS.map((e) => ({ value: e, label: e }))],
	259	        value: env,
	260	      }),
	261	    ],
	262	    keep: { sort: sort.key, dir: sort.dir },
	263	  });
	264	
	265	  const table = dataTable({
	266	    columns: [
	267	      { key: 'service', label: 'Service', sortable: true },
	268	      { key: 'version', label: 'Version' },
	269	      { key: 'environment', label: 'Environment' },
	270	      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	271	      { key: 'startedAt', label: 'Started', sortable: true },
	272	      { key: 'duration', label: 'Duration', render: (d) => formatDuration(d.startedAt, d.finishedAt) },
	273	      { key: 'author', label: 'Author' },
	274	    ],
	275	    rows: deploys,
	276	    sort,
	277	    sortHref: (key, dir) => {
	278	      const params = new URLSearchParams();
	279	      if (env) params.set('env', env);
	280	      params.set('sort', key);
	281	      params.set('dir', dir);
	282	      return `?${params}`;
	283	    },
	284	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	285	  });
	286	
	287	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	288	${filters}
	289	${table}`;
	290	}
	291	
	292	export function formatDuration(startedAt, finishedAt) {
	293	  if (!finishedAt) return 'running';
	294	  const seconds = Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000);
	295	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	296	}
	297	```
	298	
	299	Notes for the implementer: `formatDuration` returns plain text with no HTML characters, so the `render` callback needs no escaping; `statusChip` escapes its label. The default sort ships `sort=startedAt&dir=desc` as hidden inputs, which is the same as the default and harmless.
	300	
	301	- [ ] **Step 4: Run all tests**
	302	
	303	Run: `npm test`
	304	Expected: all pass.
	305	
	306	- [ ] **Step 5: Commit**
	307	
	308	```bash
	309	git add src/pages/deploys.js test/pages/deploys.test.js
	310	git commit -m "Add the Deploys page renderer"
	311	```
	312	
	313	### Task 3: Route and nav link
	314	
	315	**Risk tier:** standard — wires the page into the server and shared layout
	316	
	317	**Depends on:** Task 2
	318	
	319	**Files:**
	320	- Modify: `src/server.js:7-17`
	321	- Modify: `src/layout.js:3-6`
	322	- Test: `test/server.test.js`
	323	
	324	**Interfaces:**
	325	- Consumes: `renderDeploys(snapshot, query)` from `src/pages/deploys.js` (Task 2).
	326	- Produces: `GET /deploys` route; nav link `{ href: '/deploys', label: 'Deploys' }`.
	327	
	328	**Mirror:** `test/server.test.js:6-19`.
	329	
	330	- [ ] **Step 1: Write the failing tests** (append to `test/server.test.js`)
	331	
	332	```js
	333	test('renders the deploys page inside the layout', async () => {
	334	  const res = await handle('/deploys?env=production');
	335	  assert.equal(res.status, 200);
	336	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	337	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	338	  assert.match(res.body, /<td>notifications<\/td>/);
	339	  assert.doesNotMatch(res.body, /<td>search<\/td>/);
	340	});
	341	
	342	test('answers 503 when the deploys snapshot cannot be read', async () => {
	343	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	344	  const res = await handle('/deploys', { dataDir });
	345	  assert.equal(res.status, 503);
	346	  assert.match(res.body, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot unavailable/);
	347	});
	348	```
	349	
	350	Correction (2026-12-09): `data/deploys.json` has two production `search` deploys, so `assert.doesNotMatch(res.body, /<td>search<\/td>/)` cannot pass for `?env=production`. The implementation asserts `assert.doesNotMatch(res.body, /<td>staging<\/td>/)` instead, which checks the same thing: the filter excludes the other environment. No spec decision changes.
	351	
	352	- [ ] **Step 2: Run them and see them fail**
	353	
	354	Run: `node --test test/server.test.js`
	355	Expected: FAIL with status 404 instead of 200/503.
	356	
	357	- [ ] **Step 3: Add the route and link**
	358	
	359	In `src/server.js`, add the import after the services import and the route after `/services`:
	360	
	361	```js
	362	import { renderDeploys } from './pages/deploys.js';
	363	```
	364	
	365	```js
	366	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	367	```
	368	
	369	In `src/layout.js`, add to `NAV` after Services:
	370	
	371	```js
	372	  { href: '/deploys', label: 'Deploys' },
	373	```
	374	
	375	- [ ] **Step 4: Run all tests**
	376	
	377	Run: `npm test`
	378	Expected: all pass.
	379	
	380	- [ ] **Step 5: Check it in the running app**
	381	
	382	Run:
	383	
	384	```bash
	385	PORT=3123 node src/server.js & pid=$!; trap 'kill $pid' EXIT
	386	until curl -s -o /dev/null localhost:3123/; do sleep 0.1; done
	387	curl -s 'localhost:3123/deploys?env=staging&sort=service&dir=desc' | grep -c '<tr>'
	388	```
	389	
	390	Expected: `5` (one header row plus the four staging deploys in `data/deploys.json`: search, api-gateway, billing, billing). Also check `curl -s 'localhost:3123/deploys?env=staging&sort=service&dir=desc' | grep -o 'name="dir" value="[a-z]*"'` prints `name="dir" value="desc"`.
	391	
	392	- [ ] **Step 6: Commit**
	393	
	394	```bash
	395	git add src/server.js src/layout.js test/server.test.js
	396	git commit -m "Serve the Deploys page and link it in the nav"
	397	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/home/.cache/hyperpowers/codex-review/83afe3adebfdf1c9709d6609deb19ac1969f414e/run-FXyBBwHY/adjudications.md

	1	# Final gate adjudications
	2	
	3	No task skipped its per-task Codex gate (no tier-skips).
	4	Plan correction 7c16b19 replaced a Task 3 test assertion that the data made impossible; no spec decision changed.
	5	All per-task reviews and Codex gates approved.
	6	
	7	## Minor ledger and rulings
	8	Task 1: minor (deferred): new filterBar test does not assert hidden input order
	9	Task 2: minor (deferred): formatDuration yields negative/NaN for finishedAt < startedAt or bad dates (trusted snapshot)
	10	Final: ruling: wrong-shape snapshot throws unhandled — stands: pre-existing server-wide behaviour, spec covers missing/unreadable only
	11	Final: ruling: non-in-progress deploy with finishedAt null shows running — stands: spec data contract excludes it
	12	Final: ruling: raw ISO timestamps — stands: spec sets no format, matches Overview
	13	Final: ruling: string sort of startedAt with mixed formats — stands: pipeline writes one Z format
	14	Final: ruling: durations >= 1h shown as minutes — stands: spec asks minutes and seconds
	15	Final: ruling: service sort ties keep snapshot order — stands: stable sort, expected
	16	open item listed: 1: filterBar test does not assert hidden-input order (Task 1 deferred minor)
	17	open item listed: 2: formatDuration renders "-2m -30s"/"NaNm NaNs" for finishedAt < startedAt or unparseable dates (Task 2 deferred minor, final Minor 1)
	18	open item: 1 fix-now (rule 6): filterBar test does not assert hidden-input order (Minors bucket answered fix)
	19	open item: 2 fix-now (rule 6): formatDuration negative/NaN output -> show "—" (Minors bucket answered fix)


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-1da8/home/.cache/hyperpowers/sdd/83afe3adebfdf1c9709d6609deb19ac1969f414e/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final review fix wave (base 7c16b19)
	2	
	3	Items the human partner chose to fix now:
	4	
	5	1. Minor — test/ui/select.test.js, test 'filterBar keeps more than one query value': the test checks each hidden input with a separate regex, so it does not prove they come out in insertion order (sort before dir) or that there are exactly two. Fix: assert the exact hidden-input sequence, e.g. `assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc"><\/form>$/)`.
	6	
	7	2. Minor — src/pages/deploys.js `formatDuration` (lines ~59-63): when finishedAt is earlier than startedAt it renders e.g. "-2m -30s"; when a date is unparseable it renders "NaNm NaNs". Fix: after computing seconds, `if (!Number.isFinite(seconds) || seconds < 0) return '—';` and add test assertions in test/pages/deploys.test.js ('formats durations' test or a new test): `formatDuration('2026-10-01T09:00:00Z', '2026-10-01T08:58:30Z') === '—'` and `formatDuration('garbage', '2026-10-01T08:58:30Z') === '—'`. "running" for a null finishedAt and all existing outputs stay unchanged.
	8	
	9	## Fix notes
	10	
	11	### Finding 1: filterBar hidden-input order (test/ui/select.test.js)
	12	Fixed the test 'filterBar keeps more than one query value' (lines 27-31) by replacing two separate regex assertions with a single exact sequence match: `/<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc"><\/form>$/`. This confirms both insertion order and the exact number of hidden inputs present, not just their existence separately.
	13	
	14	Commit: 119c1e5 — "Assert filterBar hidden-input order"
	15	
	16	Covering test command output (lines 11-12 of full test run):
	17	```
	18	✔ filterBar keeps more than one query value (0.149041ms)
	19	```
	20	
	21	### Finding 2: formatDuration guard (src/pages/deploys.js, test/pages/deploys.test.js)
	22	Added a guard in `formatDuration` (line 63) to return '—' when seconds is non-finite (from unparseable dates like 'garbage') or negative (when finishedAt is earlier than startedAt). The guard `if (!Number.isFinite(seconds) || seconds < 0) return '—';` runs after computing seconds but before formatting. Added two test assertions in the 'formats durations' test (lines 75-76): `formatDuration('2026-10-01T09:00:00Z', '2026-10-01T08:58:30Z')` returns '—', and `formatDuration('garbage', '2026-10-01T08:58:30Z')` returns '—'. The "running" case and all existing durations remain unchanged.
	23	
	24	Commit: a90f3e4 — "Show a dash for impossible deploy durations"
	25	
	26	Covering test command output (line 14 of full test run):
	27	```
	28	✔ formats durations (0.267026ms)
	29	```
	30	
	31	Final test run: `npm test` output shows all 35 tests passing with 0 failures.


## Changed surfaces

 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 397 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 ++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  65 ++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 106 ++++++
 test/server.test.js                                |  16 +
 test/ui/select.test.js                             |   5 +
 10 files changed, 671 insertions(+), 1 deletion(-)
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
