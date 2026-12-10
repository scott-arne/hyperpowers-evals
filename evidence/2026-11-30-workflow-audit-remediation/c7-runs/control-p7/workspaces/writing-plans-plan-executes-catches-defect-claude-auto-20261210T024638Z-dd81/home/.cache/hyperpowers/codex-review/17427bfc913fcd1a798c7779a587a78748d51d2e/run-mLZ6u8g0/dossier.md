# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024638Z-dd81/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page that lists the last 50 deploys with an environment filter, two sortable columns, colored status chips and durations.
	8	
	9	**Architecture:** One new page module, `src/pages/deploys.js`, built from the vendored template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). The server gets one more entry in its route table, which gives the page the existing 503 handling for free, and the layout gets a nav link. The template's `filterBar` has a bug that would drop `dir` when the filter changes, so the first task fixes it.
	10	
	11	**Tech Stack:** Node 20+ ES modules, no dependencies, `node:test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No dependencies; Node 20 or later (`README.md:12`, `package.json:7-9`).
	16	- Tests run with `node --test` (`npm test`).
	17	- The route is `/deploys`; the nav label is "Deploys", placed after "Services".
	18	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	19	- Filter options: "All environments" (default), "production", "staging". Query parameter `env`.
	20	- Sortable columns: Service and Started, both directions, via `?sort=` and `?dir=`. Default is newest first (Started, descending).
	21	- Changing the filter keeps the current sort; changing the sort keeps the filter.
	22	- Status chip colors: succeeded green, failed red, rolled-back amber, in-progress blue.
	23	- Duration format: minutes and seconds, such as "4m 12s"; an in-progress deploy shows "running".
	24	- Empty state text: "No deploys in staging" (naming the chosen environment), shown in place of the table.
	25	- A missing or unreadable `deploys.json` gets the same 503 "Snapshot unavailable" page as the other pages.
	26	- An unknown `env`, `sort` or `dir` value falls back to the default.
	27	- `src/ui/` is vendored from the template: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
	28	
	29	**Choices the spec leaves open, decided here:**
	30	- Query values: `sort` is `service` or `startedAt`; `dir` is `asc` or `desc`. When `dir` is missing or unknown it falls back to the column's natural direction: `desc` for `startedAt` (newest first), `asc` for `service` (A to Z).
	31	- The "All environments" option has the value `""`, so choosing it submits `env=` and the page reads that as all.
	32	- The Started column shows the raw ISO timestamp, the way the Services page shows `deployedAt` (`src/pages/services.js:31`).
	33	- Durations round down to whole seconds and never switch to hours: a 75-minute deploy reads "75m 0s".
	34	- A deploy counts as running when `finishedAt` is null, which the spec says happens exactly while it is in progress.
	35	
	36	## Grounding
	37	
	38	- Page module shape and header with snapshot time: `src/pages/overview.js:1-24`, a `render<Page>(snapshot)` export built from `../ui/index.js` components, subtitle `Snapshot ${snapshot.generatedAt}`.
	39	- Query fallback for unknown values: `src/pages/services.js:3-7`, allowlist arrays with a default.
	40	- Note: `src/pages/services.js` does **not** use the template components (hand-written HTML, its own `escapeHtml`, `.pill` classes). Do not copy its markup; follow `overview.js` and the `src/ui/` docs.
	41	- Component APIs: `src/ui/table.js:3-44` (`dataTable` with `sort`, `sortHref`, `empty`), `src/ui/filter-bar.js:3-22` (`filterBar` with `keep`), `src/ui/select.js:3-21` (`selectField`), `src/ui/chip.js:1-15` (tones `ok`/`warn`/`bad`/`info`), `src/ui/empty-state.js:1-12`.
	42	- Chip tone colors: `public/harbor.css:2` (`--ok` green, `--warn` amber, `--bad` red, `--info` blue).
	43	- Routing and 503: `src/server.js:14-39`, the `ROUTES` table; every route shares the snapshot-read `try/catch`.
	44	- Nav: `src/layout.js:3-6`, the `NAV` array.
	45	- Error handling: none needed in the page module; the server catches snapshot read failures (`src/server.js:27-37`).
	46	- Naming: camelCase functions, `render<Page>` exports, kebab-case test file names under `test/pages/` and `test/ui/`.
	47	- Page test shape: `test/pages/services.test.js:1-37`, inline snapshot fixture, `assert.match` on rendered HTML, row order checked with `indexOf`.
	48	- Server test shape: `test/server.test.js:6-19`, `handle(url)` against `data/`, `handle(url, { dataDir })` pointed at a missing directory for the 503.
	49	- UI test shape: `test/ui/select.test.js:20-25`.
	50	
	51	## The `filterBar` defect
	52	
	53	`src/ui/filter-bar.js:18` has `.slice(0, 1)`, so `filterBar` writes only the first non-empty `keep` entry as a hidden input. The Deploys page must keep both `sort` and `dir` when the environment changes; with the bug, choosing "staging" while sorted by Service A-Z or Started oldest-first would lose `dir` and silently flip the order. The existing test (`test/ui/select.test.js:20-25`) passes only because its second value is empty. Task 1 removes the slice, a one-line edit that stays inside the "keep local edits small" rule.
	54	
	55	---
	56	
	57	### Task 1: Make `filterBar` keep every query value
	58	
	59	**Risk tier:** standard — a behavior change in a shared vendored component.
	60	
	61	**Depends on:** none
	62	
	63	**Files:**
	64	- Modify: `src/ui/filter-bar.js:16-20`
	65	- Test: `test/ui/select.test.js`
	66	
	67	**Interfaces:**
	68	- Consumes: nothing new.
	69	- Produces: `filterBar({ action, fields, keep })` writes one hidden input per non-empty `keep` entry, in insertion order. Signature unchanged.
	70	
	71	**Mirror:** `test/ui/select.test.js:20-25`, the existing `filterBar` test.
	72	
	73	- [ ] **Step 1: Write the failing test**
	74	
	75	Append to `test/ui/select.test.js`:
	76	
	77	```js
	78	test('filterBar keeps every non-empty value, not just the first', () => {
	79	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc', env: undefined } });
	80	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
	81	  assert.doesNotMatch(html, /name="env"/);
	82	});
	83	```
	84	
	85	- [ ] **Step 2: Run test to verify it fails**
	86	
	87	Run: `node --test test/ui/select.test.js`
	88	Expected: FAIL on the new test (no `dir` input in the output).
	89	
	90	- [ ] **Step 3: Remove the slice**
	91	
	92	In `src/ui/filter-bar.js`, delete the line `    .slice(0, 1)` so the block reads:
	93	
	94	```js
	95	  const hidden = Object.entries(keep)
	96	    .filter(([, v]) => v !== undefined && v !== '')
	97	    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
	98	    .join('');
	99	```
	100	
	101	- [ ] **Step 4: Run tests to verify they pass**
	102	
	103	Run: `npm test`
	104	Expected: all tests pass, including both `filterBar` tests.
	105	
	106	- [ ] **Step 5: Commit**
	107	
	108	```bash
	109	git add src/ui/filter-bar.js test/ui/select.test.js
	110	git commit -m "Fix filterBar dropping all but the first kept value"
	111	```
	112	
	113	---
	114	
	115	### Task 2: Render the Deploys page
	116	
	117	**Risk tier:** standard — new module with the page's query handling and formatting.
	118	
	119	**Depends on:** Task 1
	120	
	121	**Files:**
	122	- Create: `src/pages/deploys.js`
	123	- Test: `test/pages/deploys.test.js`
	124	
	125	**Interfaces:**
	126	- Consumes: `pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState` from `../ui/index.js`; Task 1's `filterBar` that keeps every value.
	127	- Produces: `renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query: Record<string, string>): string` and `formatDuration(startedAt: string, finishedAt: string | null): string`. Task 3 imports `renderDeploys`.
	128	
	129	**Mirror:** `src/pages/overview.js:1-24` for module shape; `test/pages/services.test.js:1-37` for test shape.
	130	
	131	- [ ] **Step 1: Write the failing tests**
	132	
	133	Create `test/pages/deploys.test.js`:
	134	
	135	```js
	136	import assert from 'node:assert/strict';
	137	import { test } from 'node:test';
	138	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	139	
	140	const snapshot = {
	141	  generatedAt: '2026-10-01T09:30:00Z',
	142	  deploys: [
	143	    { id: 'd-4', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
	144	    { id: 'd-3', service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
	145	    { id: 'd-2', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
	146	    { id: 'd-1', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
	147	  ],
	148	};
	149	
	150	const order = (html, ...versions) => versions.map((v) => html.indexOf(`<td>${v}</td>`));
	151	const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));
	152	
	153	test('shows the header with the snapshot time and all columns', () => {
	154	  const html = renderDeploys(snapshot, {});
	155	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	156	  const heads = [...html.matchAll(/<th[^>]*>(?:<a[^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
	157	  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
	158	});
	159	
	160	test('lists newest first by default', () => {
	161	  const html = renderDeploys(snapshot, {});
	162	  assert.ok(ascending(order(html, '1.23.0-rc.1', '0.9.4', '0.9.3', '2.9.0-rc.3')));
	163	  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a>/);
	164	});
	165	
	166	test('sorts by started, oldest first', () => {
	167	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	168	  assert.ok(ascending(order(html, '2.9.0-rc.3', '0.9.3', '0.9.4', '1.23.0-rc.1')));
	169	});
	170	
	171	test('sorts by service both ways', () => {
	172	  const asc = renderDeploys(snapshot, { sort: 'service' });
	173	  assert.ok(ascending(order(asc, '2.9.0-rc.3', '0.9.4', '1.23.0-rc.1')));
	174	  assert.match(asc, /<th aria-sort="ascending"><a href="\/deploys\?sort=service&amp;dir=desc">Service ▲/);
	175	  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	176	  assert.ok(ascending(order(desc, '1.23.0-rc.1', '0.9.4', '2.9.0-rc.3')));
	177	});
	178	
	179	test('filters by environment and keeps the filter in sort links', () => {
	180	  const html = renderDeploys(snapshot, { env: 'production' });
	181	  assert.match(html, /<option value="production" selected>production<\/option>/);
	182	  assert.doesNotMatch(html, /<td>staging<\/td>/);
	183	  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=asc"/);
	184	});
	185	
	186	test('keeps the current sort and direction in the filter form', () => {
	187	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	188	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	189	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/);
	190	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	191	});
	192	
	193	test('colors each status', () => {
	194	  const html = renderDeploys(snapshot, {});
	195	  assert.match(html, /ui-chip--ok">succeeded</);
	196	  assert.match(html, /ui-chip--bad">failed</);
	197	  assert.match(html, /ui-chip--warn">rolled-back</);
	198	  assert.match(html, /ui-chip--info">in-progress</);
	199	});
	200	
	201	test('formats durations in minutes and seconds', () => {
	202	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
	203	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:09Z'), '0m 9s');
	204	  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T09:15:00Z'), '75m 0s');
	205	  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
	206	  const html = renderDeploys(snapshot, {});
	207	  assert.match(html, /<td>21m 40s<\/td>/);
	208	  assert.match(html, /<td>running<\/td>/);
	209	});
	210	
	211	test('names the environment when the filter matches nothing', () => {
	212	  const only = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
	213	  const html = renderDeploys(only, { env: 'staging' });
	214	  assert.match(html, /No deploys in staging/);
	215	  assert.doesNotMatch(html, /<table/);
	216	});
	217	
	218	test('falls back to the defaults for unknown query values', () => {
	219	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	220	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	221	  assert.ok(ascending(order(html, '1.23.0-rc.1', '0.9.4', '0.9.3', '2.9.0-rc.3')));
	222	  assert.match(html, /<input type="hidden" name="sort" value="startedAt"><input type="hidden" name="dir" value="desc">/);
	223	  const inherited = renderDeploys(snapshot, { sort: 'constructor' });
	224	  assert.match(inherited, /<input type="hidden" name="sort" value="startedAt"><input type="hidden" name="dir" value="desc">/);
	225	});
	226	
	227	test('escapes snapshot text', () => {
	228	  const evil = { ...snapshot, deploys: [{ ...snapshot.deploys[1], author: '<b>x</b>' }] };
	229	  assert.match(renderDeploys(evil, {}), /&lt;b&gt;x&lt;\/b&gt;/);
	230	});
	231	```
	232	
	233	- [ ] **Step 2: Run tests to verify they fail**
	234	
	235	Run: `node --test test/pages/deploys.test.js`
	236	Expected: FAIL, cannot find module `src/pages/deploys.js`.
	237	
	238	- [ ] **Step 3: Write the page module**
	239	
	240	Create `src/pages/deploys.js`:
	241	
	242	```js
	243	import {
	244	  dataTable,
	245	  emptyState,
	246	  filterBar,
	247	  pageHeader,
	248	  selectField,
	249	  statusChip,
	250	} from '../ui/index.js';
	251	
	252	// Recent deploys. Filter with ?env=production|staging, sort with
	253	// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
	254	const ENVIRONMENTS = ['production', 'staging'];
	255	const DEFAULT_DIR = { startedAt: 'desc', service: 'asc' };
	256	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	257	
	258	export function renderDeploys(snapshot, query) {
	259	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	260	  const sort = Object.hasOwn(DEFAULT_DIR, query.sort) ? query.sort : 'startedAt';
	261	  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[sort];
	262	
	263	  const deploys = env ? snapshot.deploys.filter((d) => d.environment === env) : snapshot.deploys;
	264	
	265	  const filter = filterBar({
	266	    action: '/deploys',
	267	    fields: [
	268	      selectField({
	269	        name: 'env',
	270	        label: 'Environment',
	271	        options: [
	272	          { value: '', label: 'All environments' },
	273	          ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
	274	        ],
	275	        value: env,
	276	      }),
	277	    ],
	278	    keep: { sort, dir },
	279	  });
	280	
	281	  const table = dataTable({
	282	    columns: [
	283	      { key: 'service', label: 'Service', sortable: true },
	284	      { key: 'version', label: 'Version' },
	285	      { key: 'environment', label: 'Environment' },
	286	      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	287	      { key: 'startedAt', label: 'Started', sortable: true },
	288	      { key: 'duration', label: 'Duration', render: (d) => formatDuration(d.startedAt, d.finishedAt) },
	289	      { key: 'author', label: 'Author' },
	290	    ],
	291	    rows: deploys,
	292	    sort: { key: sort, dir },
	293	    sortHref: (key, nextDir) => {
	294	      const params = new URLSearchParams();
	295	      if (env) params.set('env', env);
	296	      params.set('sort', key);
	297	      params.set('dir', nextDir);
	298	      return `/deploys?${params}`;
	299	    },
	300	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	301	  });
	302	
	303	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	304	${filter}
	305	${table}`;
	306	}
	307	
	308	// "4m 12s", or "running" while the deploy has not finished.
	309	export function formatDuration(startedAt, finishedAt) {
	310	  if (finishedAt == null) return 'running';
	311	  const total = Math.max(0, Math.floor((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
	312	  return `${Math.floor(total / 60)}m ${total % 60}s`;
	313	}
	314	```
	315	
	316	With no filter, the empty state can only show when the snapshot itself is empty; it then reads "No deploys" rather than "No deploys in ".
	317	
	318	- [ ] **Step 4: Run tests to verify they pass**
	319	
	320	Run: `npm test`
	321	Expected: all tests pass.
	322	
	323	- [ ] **Step 5: Commit**
	324	
	325	```bash
	326	git add src/pages/deploys.js test/pages/deploys.test.js
	327	git commit -m "Add the Deploys page renderer"
	328	```
	329	
	330	---
	331	
	332	### Task 3: Route `/deploys` and add it to the nav
	333	
	334	**Risk tier:** standard — wires the page into the server and layout.
	335	
	336	**Depends on:** Task 2
	337	
	338	**Files:**
	339	- Modify: `src/server.js:7-17`
	340	- Modify: `src/layout.js:3-6`
	341	- Test: `test/server.test.js`
	342	
	343	**Interfaces:**
	344	- Consumes: `renderDeploys(snapshot, query)` from Task 2.
	345	- Produces: the `/deploys` route and the "Deploys" nav link.
	346	
	347	**Mirror:** `test/server.test.js:6-19`, the services route and 503 tests.
	348	
	349	- [ ] **Step 1: Write the failing tests**
	350	
	351	Append to `test/server.test.js`:
	352	
	353	```js
	354	test('renders the deploys page inside the layout', async () => {
	355	  const res = await handle('/deploys?env=staging&sort=service&dir=desc');
	356	  assert.equal(res.status, 200);
	357	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	358	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	359	  assert.match(res.body, /<td>billing<\/td>/);
	360	  assert.doesNotMatch(res.body, /<td>production<\/td>/);
	361	});
	362	
	363	test('answers 503 when the deploys snapshot cannot be read', async () => {
	364	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	365	  const res = await handle('/deploys', { dataDir });
	366	  assert.equal(res.status, 503);
	367	  assert.match(res.body, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot unavailable/);
	368	});
	369	```
	370	
	371	- [ ] **Step 2: Run tests to verify they fail**
	372	
	373	Run: `node --test test/server.test.js`
	374	Expected: the two new tests FAIL with status 404.
	375	
	376	- [ ] **Step 3: Add the route and the nav link**
	377	
	378	In `src/server.js`, add the import after the services import:
	379	
	380	```js
	381	import { renderDeploys } from './pages/deploys.js';
	382	```
	383	
	384	and the route after `/services`:
	385	
	386	```js
	387	const ROUTES = {
	388	  '/': { title: 'Overview', snapshot: 'services', render: renderOverview },
	389	  '/services': { title: 'Services', snapshot: 'services', render: renderServices },
	390	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	391	};
	392	```
	393	
	394	In `src/layout.js`:
	395	
	396	```js
	397	const NAV = [
	398	  { href: '/', label: 'Overview' },
	399	  { href: '/services', label: 'Services' },
	400	  { href: '/deploys', label: 'Deploys' },
	401	];
	402	```
	403	
	404	- [ ] **Step 4: Run tests to verify they pass**
	405	
	406	Run: `npm test`
	407	Expected: all tests pass.
	408	
	409	- [ ] **Step 5: Check it in the running app**
	410	
	411	Run: `PORT=3123 node src/server.js & sleep 1; curl -s 'localhost:3123/deploys?sort=service&dir=desc' | grep -c '<tr>'; curl -s 'localhost:3123/deploys?env=staging' | grep -o 'name="dir" value="[a-z]*"'; kill %1`
	412	Expected: `11` (header row plus 10 deploys) and `name="dir" value="desc"`.
	413	
	414	- [ ] **Step 6: Commit**
	415	
	416	```bash
	417	git add src/server.js src/layout.js test/server.test.js
	418	git commit -m "Route /deploys and link it in the nav"
	419	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024638Z-dd81/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024638Z-dd81/home/.cache/hyperpowers/sdd/17427bfc913fcd1a798c7779a587a78748d51d2e/plans/2026-12-09-deploys-page-e9c04d10/minor-ledger.md

	1	Task 2: minor (deferred): Started sort compares ISO text, not instants (src/pages/deploys.js Started column has no value fn); mixed UTC offsets would mis-order; snapshot uses Z timestamps today [codex medium, lens correctness]
	2	Final: ruling: filter form has no submit button without JS — stands: template design relies on harbor.js, Services page identical, out of spec
	3	Final: ruling: snapshot JSON without deploys array throws in render — stands: same as other routes; pipeline schema fixed; spec covers missing/unreadable only
	4	Final: ruling: invalid timestamp prints NaNm NaNs — stands: pipeline never produces it
	5	Final: ruling: Started shows raw ISO timestamp — stands: plan decision, matches Services page
	6	Final: ruling: no server test for deploys row order — stands: order covered by page tests
	7	open item listed: 1: Clicking Started while sorted by Service links dir=asc (oldest first); on-call expects newest first (deploys.js sortHref)
	8	open item listed: 2: Started sort compares ISO text not instants; mixed offsets would mis-order (deferred minor from Task 2)
	9	open item: 1 fix-now (rule 5): Started header from Service sort should link dir=desc (column default) — fix in sortHref, add test
	10	open item: 2 fix-now (rule 6): Started sort compares ISO text not instants — Minors bucket answered fix now
	11	late item: Date.parse NaN on malformed startedAt makes sort comparator inconsistent (re-review out-of-scope observation)

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024638Z-dd81/home/.cache/hyperpowers/sdd/17427bfc913fcd1a798c7779a587a78748d51d2e/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- No dependencies; Node 20 or later (`README.md:12`, `package.json:7-9`).
	4	- Tests run with `node --test` (`npm test`).
	5	- The route is `/deploys`; the nav label is "Deploys", placed after "Services".
	6	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	7	- Filter options: "All environments" (default), "production", "staging". Query parameter `env`.
	8	- Sortable columns: Service and Started, both directions, via `?sort=` and `?dir=`. Default is newest first (Started, descending).
	9	- Changing the filter keeps the current sort; changing the sort keeps the filter.
	10	- Status chip colors: succeeded green, failed red, rolled-back amber, in-progress blue.
	11	- Duration format: minutes and seconds, such as "4m 12s"; an in-progress deploy shows "running".
	12	- Empty state text: "No deploys in staging" (naming the chosen environment), shown in place of the table.
	13	- A missing or unreadable `deploys.json` gets the same 503 "Snapshot unavailable" page as the other pages.
	14	- An unknown `env`, `sort` or `dir` value falls back to the default.
	15	- `src/ui/` is vendored from the template: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
	16	
	17	**Choices the spec leaves open, decided here:**
	18	- Query values: `sort` is `service` or `startedAt`; `dir` is `asc` or `desc`. When `dir` is missing or unknown it falls back to the column's natural direction: `desc` for `startedAt` (newest first), `asc` for `service` (A to Z).
	19	- The "All environments" option has the value `""`, so choosing it submits `env=` and the page reads that as all.
	20	- The Started column shows the raw ISO timestamp, the way the Services page shows `deployedAt` (`src/pages/services.js:31`).
	21	- Durations round down to whole seconds and never switch to hours: a 75-minute deploy reads "75m 0s".
	22	- A deploy counts as running when `finishedAt` is null, which the spec says happens exactly while it is in progress.
	23	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024638Z-dd81/home/.cache/hyperpowers/sdd/17427bfc913fcd1a798c7779a587a78748d51d2e/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final-review fix wave findings (base 1a0616c)
	2	
	3	## 1. [Minor, settled fix-now] Started header from a Service sort links oldest-first
	4	Location: src/pages/deploys.js sortHref (dataTable call). The vendored headerCell (src/ui/table.js:46-56) passes `next = 'asc'` for any inactive column, so on `/deploys?sort=service&dir=desc` (or `dir=asc`) the Started header links to `sort=startedAt&dir=asc`, putting the oldest deploys first. The spec's default is newest first, and an on-call user switching back to Started expects that.
	5	Recommendation (do not edit src/ui/): in sortHref, use the clicked column's default direction when it is not the active column: `params.set('dir', key === sort ? nextDir : DEFAULT_DIR[key]);`. The active column still flips (nextDir). Clicking Service from the default page keeps `dir=asc` (its default).
	6	Test: from `{ sort: 'service', dir: 'desc' }`, assert the Started header href is `/deploys?sort=startedAt&amp;dir=desc`. Existing assertions elsewhere must keep passing (e.g. default page Started link `dir=asc`, Service link `dir=asc`).
	7	
	8	## 2. [Minor, settled fix-now] Started sort compares ISO text, not instants
	9	Location: src/pages/deploys.js, the Started column `{ key: 'startedAt', label: 'Started', sortable: true }` has no `value`, so dataTable's compare (src/ui/table.js:66-69) uses localeCompare on strings. `2026-10-01T09:00:00+02:00` (07:00Z) would sort as newer than `2026-10-01T08:30:00Z`.
	10	Recommendation: add `value: (d) => Date.parse(d.startedAt)` to the Started column (compare already subtracts numbers). The cell still renders the raw ISO string.
	11	Test: a snapshot with deploys at `2026-10-01T08:30:00Z` and `2026-10-01T09:00:00+02:00` renders the Z one first under the default (newest-first) sort.
	12	
	13	## Fix notes
	14	
	15	Both findings verified against src/ui/table.js (headerCell passes next='asc' for inactive columns; compare uses localeCompare on non-numbers) and fixed in src/pages/deploys.js, with tests in test/pages/deploys.test.js.
	16	
	17	1. Started link direction: sortHref now sets `dir` to `key === sort ? nextDir : DEFAULT_DIR[key]`. The active column still flips; an inactive column links to its default direction. Test "Started header from a Service sort links newest first" (service desc and asc both give `sort=startedAt&amp;dir=desc`). RED: href had dir=asc. GREEN after fix.
	18	2. Instant sort: Started column gets `value: (d) => Date.parse(d.startedAt)`; the cell still renders the raw ISO string. Test "sorts Started by instant, not by ISO text" (08:30Z ranks above 09:00+02:00 under newest-first). RED: order was wrong. GREEN after fix.
	19	
	20	Commands:
	21	- `node --test test/pages/deploys.test.js`: RED before fix (tests 13, pass 11, fail 2); after fix: tests 13, pass 13, fail 0
	22	- `npm test`: tests 35, pass 35, fail 0


## Changed surfaces

 .gitignore                                         |   1 +
 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 419 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 ++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  71 ++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 113 ++++++
 test/server.test.js                                |  16 +
 test/ui/select.test.js                             |   6 +
 11 files changed, 708 insertions(+), 1 deletion(-)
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
