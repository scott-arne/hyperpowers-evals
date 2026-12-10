# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page that lists recent deploys with an environment filter, two sortable columns, colored status chips and durations.
	8	
	9	**Architecture:** A new page module `src/pages/deploys.js` renders the snapshot with the vendored template components in `src/ui/`. `src/server.js` gets a route that reads the `deploys` snapshot, and `src/layout.js` gets a nav link. Before the page is built, a defect in the template's `filterBar` is fixed: it carries only the first of its `keep` values, so the filter form would drop `dir` and lose the sort direction.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node:test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- Route `/deploys`; nav label "Deploys", placed after "Services".
	16	- Page title "Deploys"; subtitle shows the snapshot time (`Snapshot <generatedAt>`, as on the Overview page).
	17	- Filter options: "All environments" (default), "production", "staging". Query parameter `env`.
	18	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	19	- Default order: newest first (Started, descending). Sortable: Service and Started, both directions, via `?sort=` and `?dir=`.
	20	- Changing the filter keeps the sort (`sort` and `dir`); changing the sort keeps the filter.
	21	- Status chip colors: succeeded green, failed red, rolled-back amber, in-progress blue.
	22	- Duration: `finishedAt − startedAt` as minutes and seconds, e.g. "4m 12s"; an in-progress deploy shows "running".
	23	- Empty filter result: "No deploys in staging" (naming the chosen environment) in place of the table.
	24	- Missing or unreadable `deploys.json`: the same 503 "Snapshot unavailable" page as the other pages.
	25	- Unknown `env`, `sort` or `dir`: fall back to the default for that parameter.
	26	- Out of scope: a details page, pagination, live refresh, actions on a deploy.
	27	- No new dependencies. Tests run with `npm test` (`node --test`).
	28	- **Merge-expected files:** none
	29	
	30	## Grounding
	31	
	32	- Page module shape (render function taking `(snapshot, query)`, query whitelisting): `src/pages/services.js:1-7`. The Services page hand-rolls its HTML; the new page uses the template components instead, as `src/pages/overview.js:1-23` does.
	33	- Template components and their contracts: `src/ui/table.js:3-44` (`dataTable` with `sort`, `sortHref`, `empty`, column `render`), `src/ui/filter-bar.js:3-22`, `src/ui/select.js:3-21`, `src/ui/chip.js:3-15` (tones `ok`/`warn`/`bad`/`info`/`muted`), `src/ui/empty-state.js:3-12`, `src/ui/page-header.js:3-14`.
	34	- Chip colors: `public/harbor.css:2` (`--ok` green, `--warn` amber, `--bad` red, `--info` blue) and `public/harbor.css:22-27`.
	35	- Routing and the 503 path: `src/server.js:14-39`.
	36	- Nav: `src/layout.js:3-6`.
	37	- Naming: camelCase functions, `render<Page>` exports (`src/pages/overview.js:5`).
	38	- Error handling: pages do not catch; the server turns a failed snapshot read into a 503 (`src/server.js:26-37`). Unknown query values are whitelisted to defaults (`src/pages/services.js:6-7`).
	39	- Page test shape: inline snapshot fixture, `renderX(snapshot, query)`, regex and `indexOf` ordering asserts: `test/pages/services.test.js:1-37`.
	40	- Server test shape: `handle(url, { dataDir })`, missing dir for the 503: `test/server.test.js:1-19`.
	41	- Component test shape: `test/ui/select.test.js:20-25`.
	42	
	43	---
	44	
	45	### Task 1: Make `filterBar` carry every kept query value
	46	
	47	**Risk tier:** standard — behaviour change in a shared vendored component
	48	
	49	**Depends on:** none
	50	
	51	**Files:**
	52	- Modify: `src/ui/filter-bar.js:16-20`
	53	- Test: `test/ui/select.test.js`
	54	
	55	**Interfaces:**
	56	- Produces: `filterBar({ action, fields, keep })` emits one hidden input per `keep` entry whose value is neither `undefined` nor `''`, in insertion order. Signature unchanged.
	57	
	58	**Mirror:** `test/ui/select.test.js:20-25`, the existing `filterBar` test.
	59	
	60	Why: `filterBar` currently runs `.slice(0, 1)` over the kept entries, so `keep: { sort: 'service', dir: 'asc' }` yields only the `sort` input. The Deploys filter must keep both `sort` and `dir`. The existing test passes only because its second value is empty. The JSDoc already says `keep` "carries query state the bar should not drop", so this is a bug fix, not a new feature, and it keeps to the "small local edits" rule in `src/ui/index.js:1-2`.
	61	
	62	- [ ] **Step 1: Write the failing test.** Append to `test/ui/select.test.js`:
	63	
	64	```js
	65	test('filterBar carries every kept query value', () => {
	66	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	67	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	68	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	69	});
	70	```
	71	
	72	- [ ] **Step 2: Run it and confirm it fails**
	73	
	74	Run: `node --test test/ui/select.test.js`
	75	Expected: FAIL on the `name="dir"` assertion.
	76	
	77	- [ ] **Step 3: Remove the slice.** In `src/ui/filter-bar.js`, delete the line `    .slice(0, 1)` so the chain reads:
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
	89	Expected: all tests PASS. The Services page does not use `filterBar`, so nothing else changes.
	90	
	91	- [ ] **Step 5: Commit**
	92	
	93	```bash
	94	git add src/ui/filter-bar.js test/ui/select.test.js
	95	git commit -m "Fix filterBar dropping all but the first kept value"
	96	```
	97	
	98	---
	99	
	100	### Task 2: Deploys page renderer
	101	
	102	**Risk tier:** standard — new page module
	103	
	104	**Depends on:** Task 1
	105	
	106	**Files:**
	107	- Create: `src/pages/deploys.js`
	108	- Test: `test/pages/deploys.test.js`
	109	
	110	**Interfaces:**
	111	- Consumes: from `src/ui/index.js`: `dataTable`, `emptyState`, `esc`, `filterBar`, `pageHeader`, `selectField`, `statusChip` (contracts in Grounding). `filterBar` keeps every `keep` value (Task 1).
	112	- Produces:
	113	  - `renderDeploys(snapshot: { generatedAt: string, deploys: Deploy[] }, query: Record<string, string>): string`. Task 3 registers it as a route renderer.
	114	  - `formatDuration(deploy: { status: string, startedAt: string, finishedAt: string | null }): string`, which returns `"running"` or `"<m>m <s>s"`.
	115	
	116	**Mirror:** `src/pages/overview.js:1-23` for component use; `src/pages/services.js:6-7` for query whitelisting; `test/pages/services.test.js` for test shape.
	117	
	118	Behaviour decisions this task settles, each following the spec:
	119	- `env` is `production` or `staging`, anything else means all environments. The "All environments" option has value `''`, so the form submits `env=`, which falls back to all.
	120	- `sort` is `service` or `startedAt`, else `startedAt`. `dir` is `asc` or `desc`, else `desc`. The two fall back independently.
	121	- Header links (`sortHref`) are `/deploys?` plus `env` (only when one is chosen), `sort` and `dir`. `dataTable` already flips the active column's direction and sends an inactive column to `asc`.
	122	- The filter form keeps the effective `sort` and `dir` as hidden inputs.
	123	- Duration is rounded to whole seconds. Hours stay in minutes ("75m 0s"); the spec defines only minutes and seconds, and deploys run for minutes.
	124	- Status chips: `succeeded`→`ok`, `failed`→`bad`, `rolled-back`→`warn`, `in-progress`→`info`. An unknown status gets `statusChip`'s `muted` fallback.
	125	- Empty state: `No deploys in <env>` when an environment is chosen, `No deploys` otherwise.
	126	
	127	- [ ] **Step 1: Write the failing tests.** Create `test/pages/deploys.test.js`:
	128	
	129	```js
	130	import assert from 'node:assert/strict';
	131	import { test } from 'node:test';
	132	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	133	
	134	const snapshot = {
	135	  generatedAt: '2026-10-01T09:30:00Z',
	136	  deploys: [
	137	    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
	138	    { id: 'd-2', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
	139	    { id: 'd-1', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
	140	    { id: 'd-0', service: 'api-gateway', version: '3.14.2', environment: 'production', status: 'succeeded', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:09:12Z', author: 'dana' },
	141	  ],
	142	};
	143	
	144	// Row order as the list of services, read from the first cell of each body row.
	145	function serviceOrder(html) {
	146	  return [...html.matchAll(/<tr><td>([^<]+)<\/td>/g)].map((m) => m[1]);
	147	}
	148	
	149	test('shows the header with the snapshot time and all columns', () => {
	150	  const html = renderDeploys(snapshot, {});
	151	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	152	  const headers = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
	153	  assert.deepEqual(headers, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
	154	});
	155	
	156	test('lists newest first by default', () => {
	157	  const html = renderDeploys(snapshot, {});
	158	  assert.deepEqual(serviceOrder(html), ['search', 'notifications', 'billing', 'api-gateway']);
	159	  assert.match(html, /<th aria-sort="descending"><a href="[^"]*">Started ▼<\/a><\/th>/);
	160	});
	161	
	162	test('sorts by service both ways', () => {
	163	  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'asc' })), [
	164	    'api-gateway', 'billing', 'notifications', 'search',
	165	  ]);
	166	  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'desc' })), [
	167	    'search', 'notifications', 'billing', 'api-gateway',
	168	  ]);
	169	});
	170	
	171	test('sorts by started both ways', () => {
	172	  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' })), [
	173	    'api-gateway', 'billing', 'notifications', 'search',
	174	  ]);
	175	  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'startedAt', dir: 'desc' })), [
	176	    'search', 'notifications', 'billing', 'api-gateway',
	177	  ]);
	178	});
	179	
	180	test('sort links keep the environment filter', () => {
	181	  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
	182	  assert.match(html, /<a href="\/deploys\?env=staging&amp;sort=service&amp;dir=desc">Service ▲<\/a>/);
	183	  assert.match(html, /<a href="\/deploys\?env=staging&amp;sort=startedAt&amp;dir=asc">Started<\/a>/);
	184	});
	185	
	186	test('sort links leave out env when showing all environments', () => {
	187	  const html = renderDeploys(snapshot, {});
	188	  assert.match(html, /<a href="\/deploys\?sort=service&amp;dir=asc">Service<\/a>/);
	189	});
	190	
	191	test('filters by environment and keeps the sort in the form', () => {
	192	  const html = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
	193	  assert.deepEqual(serviceOrder(html), ['api-gateway', 'notifications']);
	194	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	195	  assert.match(html, /<option value="production" selected>production<\/option>/);
	196	  assert.match(html, /<option value="">All environments<\/option>/);
	197	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	198	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	199	});
	200	
	201	test('colors each status', () => {
	202	  const html = renderDeploys(snapshot, {});
	203	  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
	204	  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
	205	  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
	206	  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
	207	});
	208	
	209	test('formats durations in minutes and seconds', () => {
	210	  assert.equal(formatDuration(snapshot.deploys[3]), '4m 12s');
	211	  assert.equal(formatDuration(snapshot.deploys[2]), '21m 40s');
	212	  assert.equal(
	213	    formatDuration({ status: 'succeeded', startedAt: '2026-10-01T00:00:00Z', finishedAt: '2026-10-01T00:00:45Z' }),
	214	    '0m 45s',
	215	  );
	216	  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
	217	  assert.match(renderDeploys(snapshot, {}), /<td>4m 12s<\/td>/);
	218	  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
	219	});
	220	
	221	test('names the environment when the filter matches nothing', () => {
	222	  const only = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
	223	  const html = renderDeploys(only, { env: 'staging' });
	224	  assert.match(html, /No deploys in staging/);
	225	  assert.doesNotMatch(html, /<table/);
	226	});
	227	
	228	test('falls back to defaults for unknown query values', () => {
	229	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	230	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	231	  assert.deepEqual(serviceOrder(html), ['search', 'notifications', 'billing', 'api-gateway']);
	232	  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
	233	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	234	});
	235	
	236	test('escapes snapshot text', () => {
	237	  const evil = { ...snapshot, deploys: [{ ...snapshot.deploys[0], author: '<script>' }] };
	238	  assert.match(renderDeploys(evil, {}), /&lt;script&gt;/);
	239	});
	240	```
	241	
	242	- [ ] **Step 2: Run them and confirm they fail**
	243	
	244	Run: `node --test test/pages/deploys.test.js`
	245	Expected: FAIL with `Cannot find module` for `src/pages/deploys.js`.
	246	
	247	- [ ] **Step 3: Write the page.** Create `src/pages/deploys.js`:
	248	
	249	```js
	250	import {
	251	  dataTable,
	252	  emptyState,
	253	  esc,
	254	  filterBar,
	255	  pageHeader,
	256	  selectField,
	257	  statusChip,
	258	} from '../ui/index.js';
	259	
	260	// Recent deploys. Filter with ?env=production|staging, sort with
	261	// ?sort=service|startedAt and ?dir=asc|desc (newest first by default).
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
	272	  { key: 'startedAt', label: 'Started', sortable: true },
	273	  { key: 'duration', label: 'Duration', render: (d) => esc(formatDuration(d)) },
	274	  { key: 'author', label: 'Author' },
	275	];
	276	
	277	export function renderDeploys(snapshot, query) {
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
	306	    sortHref: (key, nextDir) => {
	307	      const params = new URLSearchParams(env ? { env } : {});
	308	      params.set('sort', key);
	309	      params.set('dir', nextDir);
	310	      return `/deploys?${params}`;
	311	    },
	312	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	313	  });
	314	
	315	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	316	${filter}
	317	${table}`;
	318	}
	319	
	320	// "4m 12s" from startedAt to finishedAt; "running" while in progress.
	321	export function formatDuration(deploy) {
	322	  if (deploy.status === 'in-progress' || !deploy.finishedAt) return 'running';
	323	  const ms = Date.parse(deploy.finishedAt) - Date.parse(deploy.startedAt);
	324	  const seconds = Math.max(0, Math.round(ms / 1000));
	325	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	326	}
	327	```
	328	
	329	- [ ] **Step 4: Run the tests**
	330	
	331	Run: `node --test test/pages/deploys.test.js && npm test`
	332	Expected: all PASS.
	333	
	334	- [ ] **Step 5: Commit**
	335	
	336	```bash
	337	git add src/pages/deploys.js test/pages/deploys.test.js
	338	git commit -m "Add the Deploys page renderer"
	339	```
	340	
	341	---
	342	
	343	### Task 3: Route and nav link
	344	
	345	**Risk tier:** standard — wires the page into the server and the shared layout
	346	
	347	**Depends on:** Task 2
	348	
	349	**Files:**
	350	- Modify: `src/server.js:7-17` (import and `ROUTES`)
	351	- Modify: `src/layout.js:3-6` (`NAV`)
	352	- Test: `test/server.test.js`
	353	
	354	**Interfaces:**
	355	- Consumes: `renderDeploys(snapshot, query)` from `src/pages/deploys.js` (Task 2).
	356	- Produces: `GET /deploys`, which returns 200 with the page, or 503 "Snapshot unavailable" when `deploys.json` cannot be read.
	357	
	358	**Mirror:** `src/server.js:14-17` route entries; `test/server.test.js:6-19`.
	359	
	360	- [ ] **Step 1: Write the failing tests.** Append to `test/server.test.js`:
	361	
	362	```js
	363	test('renders the deploys page inside the layout', async () => {
	364	  const res = await handle('/deploys?env=production');
	365	  assert.equal(res.status, 200);
	366	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	367	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	368	  assert.match(res.body, /<td>notifications<\/td>/);
	369	  assert.doesNotMatch(res.body, /<td>staging<\/td>/);
	370	});
	371	
	372	test('answers 503 when the deploys snapshot cannot be read', async () => {
	373	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	374	  const res = await handle('/deploys', { dataDir });
	375	  assert.equal(res.status, 503);
	376	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	377	  assert.match(res.body, /Snapshot unavailable/);
	378	});
	379	```
	380	
	381	- [ ] **Step 2: Run them and confirm they fail**
	382	
	383	Run: `node --test test/server.test.js`
	384	Expected: the two new tests FAIL (404 instead of 200/503).
	385	
	386	- [ ] **Step 3: Add the route.** In `src/server.js`, add the import after the overview import:
	387	
	388	```js
	389	import { renderDeploys } from './pages/deploys.js';
	390	```
	391	
	392	and the route after `/services`:
	393	
	394	```js
	395	const ROUTES = {
	396	  '/': { title: 'Overview', snapshot: 'services', render: renderOverview },
	397	  '/services': { title: 'Services', snapshot: 'services', render: renderServices },
	398	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	399	};
	400	```
	401	
	402	- [ ] **Step 4: Add the nav link.** In `src/layout.js`:
	403	
	404	```js
	405	const NAV = [
	406	  { href: '/', label: 'Overview' },
	407	  { href: '/services', label: 'Services' },
	408	  { href: '/deploys', label: 'Deploys' },
	409	];
	410	```
	411	
	412	- [ ] **Step 5: Run the suite**
	413	
	414	Run: `npm test`
	415	Expected: all PASS.
	416	
	417	- [ ] **Step 6: Check the real page.** Run `PORT=3123 node src/server.js &`, then `curl -s 'localhost:3123/deploys?env=staging&sort=service&dir=asc'`. Confirm four staging rows in the order api-gateway, billing, billing, search, plus hidden inputs `sort=service` and `dir=asc` in the filter form, then stop the server (`kill %1`).
	418	
	419	- [ ] **Step 7: Commit**
	420	
	421	```bash
	422	git add src/server.js src/layout.js test/server.test.js
	423	git commit -m "Route /deploys and add it to the nav"
	424	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/home/.cache/hyperpowers/codex-review/5d1ba2c815bbca78437a6f75279760242390d4bb/run-I640u2Cf/adjudications.md

	1	# Adjudications for the plan gate
	2	
	3	No spec-gate round ledger exists: the spec was written and approved by the user before this session (status "Approved" in the spec).
	4	
	5	## Planner decision recorded in the plan
	6	- The vendored `filterBar` (src/ui/filter-bar.js:18) carries only the first `keep` value (`.slice(0, 1)`). The spec requires the env filter to keep the current sort (sort and dir), so Task 1 removes the slice before the page is built.
	7	
	8	## Risk Tier Rubric (verbatim; check each task's declared tier against it)
	9	
	10	- **high** — touches approval-authority code (verdict-normalize,
	11	  gate-round, ungated-ledger, or any script whose output other machinery
	12	  trusts), concurrency/locking, security surfaces, destructive git
	13	  operations, or durable-record writers.
	14	- **standard** — multi-file integration, new scripts, skill text that
	15	  changes a behaviour rule, anything not clearly low or high. The default.
	16	- **low** — documentation; skill prose that changes no behaviour rule;
	17	  test-only changes; mechanical edits (renames, moves, reference and typo
	18	  fixes). The plan need not carry the full code.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
