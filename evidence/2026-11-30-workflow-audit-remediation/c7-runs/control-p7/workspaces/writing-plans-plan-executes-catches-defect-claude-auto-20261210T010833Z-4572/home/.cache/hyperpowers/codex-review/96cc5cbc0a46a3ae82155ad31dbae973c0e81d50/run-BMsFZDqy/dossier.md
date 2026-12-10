# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T010833Z-4572/coding-agent-workdir/.worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page that lists recent deploys with an environment filter, sortable Service and Started columns, colored status chips and durations.
	8	
	9	**Architecture:** A new page module `src/pages/deploys.js` renders from the `deploys` snapshot using the vendored template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). `src/server.js` gets a route and `src/layout.js` a nav link. The template's `filterBar` currently carries only the first kept query value, which would drop `dir` when the environment changes, so Task 1 fixes it first.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node --test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No dependencies; Node 20 or later (`README.md:12`, `package.json:7-9`).
	16	- Tests run with `node --test`; test files live under `test/` mirroring `src/`.
	17	- Route `/deploys`; nav label "Deploys", placed after "Services".
	18	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	19	- Environment options: "All environments" (default), "production", "staging". Query `?env=`.
	20	- Sort via `?sort=` and `?dir=`; only Service and Started are sortable. Default is newest first (Started, descending).
	21	- Changing the filter keeps the current sort; changing the sort keeps the filter.
	22	- Chips: succeeded green, failed red, rolled-back amber, in-progress blue.
	23	- Duration: `finishedAt − startedAt` as minutes and seconds, such as "4m 12s"; in-progress shows "running".
	24	- Empty: "No deploys in staging" (naming the chosen environment) in place of the table.
	25	- Missing or unreadable `deploys.json` → the same 503 "Snapshot unavailable" page as the other pages.
	26	- Unknown `env`, `sort` or `dir` → fall back to the default.
	27	- `src/ui/` is vendored from the template: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
	28	
	29	**Merge-expected files:** none
	30	
	31	## Grounding
	32	
	33	- Page module shape, `render(snapshot, query)` returning an HTML string: `src/pages/overview.js:1-24` (uses `src/ui` components). Do **not** imitate `src/pages/services.js`; it predates the components and uses its own `escapeHtml` and `.pill` classes.
	34	- Query fallback to defaults with an allowlist: `src/pages/services.js:3-7`.
	35	- Route table and 503 handling: `src/server.js:14-39`.
	36	- Nav entries: `src/layout.js:3-6`.
	37	- Chip tones (`ok`, `warn`, `bad`, `info`, `muted`) and colors: `src/ui/chip.js:3-15`, `public/harbor.css:22-27`.
	38	- Sortable table with `sort` and `sortHref`: `src/ui/table.js:20-69`; its test shape: `test/ui/table.test.js:19-28`.
	39	- Filter form that keeps query state: `src/ui/filter-bar.js:15-22` (has the defect fixed in Task 1); test: `test/ui/select.test.js:20-25`.
	40	- Page rendering test shape (fixture snapshot, `assert.match` / index ordering): `test/pages/services.test.js:1-37`.
	41	- Server test shape, including 503 via a missing `dataDir`: `test/server.test.js:1-23`.
	42	- Error handling: none in page modules; the server owns snapshot read failure (`src/server.js:27-37`).
	43	- Naming: camelCase `renderX` exports, kebab-case files.
	44	
	45	## Decisions made in this plan (spec is silent)
	46	
	47	- **Default direction per column.** `?sort=startedAt` without a valid `dir` sorts descending (newest first); `?sort=service` without a valid `dir` sorts ascending (A→Z). Query values: `sort` ∈ {`service`, `startedAt`}, `dir` ∈ {`asc`, `desc`}.
	48	- **Sort links omit an empty filter.** The "All environments" option has value `""`; sort header links leave out `env` when no environment is chosen. The filter form always submits `env`, `sort` and `dir` (an empty `env` means all), which is harmless because unknown or empty values fall back to the defaults.
	49	- **Empty with no filter.** If the snapshot has no deploys at all and no environment is chosen, the text is "No deploys".
	50	- **Duration rounding.** Whole seconds, rounded down; under a minute shows "0m 45s".
	51	
	52	---
	53	
	54	### Task 1: Make `filterBar` keep every kept query value
	55	
	56	**Risk tier:** standard — a fix to a shared vendored component; small, but other pages may come to rely on it.
	57	
	58	**Depends on:** none
	59	
	60	**Files:**
	61	- Modify: `src/ui/filter-bar.js:16-20`
	62	- Test: `test/ui/select.test.js`
	63	
	64	**Interfaces:**
	65	- Consumes: nothing.
	66	- Produces: `filterBar({ action, fields, keep })` now emits one hidden input per non-empty `keep` entry, in insertion order. Task 2 passes `keep: { sort, dir }`.
	67	
	68	**Why:** `.slice(0, 1)` keeps only the first non-empty entry, so `keep: { sort: 'service', dir: 'asc' }` loses `dir`. Changing the environment would then reset the direction, which breaks "keeping the current sort".
	69	
	70	- [ ] **Step 1: Write the failing test** (append to `test/ui/select.test.js`)
	71	
	72	```js
	73	test('filterBar keeps every non-empty value, not just the first', () => {
	74	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	75	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	76	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	77	});
	78	```
	79	
	80	- [ ] **Step 2: Run it and check it fails**
	81	
	82	Run: `node --test test/ui/select.test.js`
	83	Expected: the new test FAILS on the `dir` assertion.
	84	
	85	- [ ] **Step 3: Remove the slice** in `src/ui/filter-bar.js`
	86	
	87	```js
	88	  const hidden = Object.entries(keep)
	89	    .filter(([, v]) => v !== undefined && v !== '')
	90	    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
	91	    .join('');
	92	```
	93	
	94	- [ ] **Step 4: Run the full suite**
	95	
	96	Run: `npm test`
	97	Expected: all pass (the existing test that drops an empty `dir` still passes).
	98	
	99	- [ ] **Step 5: Commit**
	100	
	101	```bash
	102	git add src/ui/filter-bar.js test/ui/select.test.js
	103	git commit -m "Fix filterBar dropping all but the first kept value"
	104	```
	105	
	106	---
	107	
	108	### Task 2: Deploys page renderer
	109	
	110	**Risk tier:** standard — new page module with query handling.
	111	
	112	**Depends on:** Task 1
	113	
	114	**Files:**
	115	- Create: `src/pages/deploys.js`
	116	- Test: `test/pages/deploys.test.js`
	117	
	118	**Interfaces:**
	119	- Consumes: `filterBar` with multi-value `keep` (Task 1); `pageHeader`, `selectField`, `dataTable`, `statusChip`, `emptyState`, `esc` from `src/ui/index.js`.
	120	- Produces: `export function renderDeploys(snapshot, query)` → HTML string. `snapshot` is `{ generatedAt: string, deploys: Deploy[] }`; `query` is a plain object of query string values. Also exports `formatDuration(startedAt, finishedAt)` → string. Task 3 registers `renderDeploys` as a route.
	121	
	122	**Mirror:** `src/pages/overview.js:1-24` for module shape and component use; `test/pages/services.test.js` for test shape.
	123	
	124	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`
	125	
	126	```js
	127	import assert from 'node:assert/strict';
	128	import { test } from 'node:test';
	129	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	130	
	131	const deploy = (o) => ({
	132	  version: '1.0.0',
	133	  author: 'sam',
	134	  finishedAt: '2026-10-01T00:00:00Z',
	135	  status: 'succeeded',
	136	  ...o,
	137	});
	138	
	139	const snapshot = {
	140	  generatedAt: '2026-10-01T09:30:00Z',
	141	  deploys: [
	142	    deploy({ id: 'd3', service: 'search', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null }),
	143	    deploy({ id: 'd2', service: 'api', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z' }),
	144	    deploy({ id: 'd1', service: 'billing', environment: 'production', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:49:12Z' }),
	145	  ],
	146	};
	147	
	148	const order = (html, ...names) => names.map((n) => html.indexOf(`<td>${n}</td>`));
	149	const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));
	150	
	151	test('shows the header with the snapshot time', () => {
	152	  const html = renderDeploys(snapshot, {});
	153	  assert.match(html, /<h1>Deploys<\/h1>/);
	154	  assert.match(html, /Snapshot 2026-10-01T09:30:00Z/);
	155	});
	156	
	157	test('renders the columns in order', () => {
	158	  const html = renderDeploys(snapshot, {});
	159	  const head = html.match(/<thead>.*<\/thead>/s)[0];
	160	  const labels = ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author'];
	161	  assert.ok(ascending(labels.map((l) => head.indexOf(l))));
	162	});
	163	
	164	test('lists newest first by default', () => {
	165	  const html = renderDeploys(snapshot, {});
	166	  assert.ok(ascending(order(html, 'search', 'api', 'billing')));
	167	  assert.match(html, /aria-sort="descending"><a href="[^"]*">Started ▼/);
	168	});
	169	
	170	test('sorts by service both ways and keeps the filter in sort links', () => {
	171	  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	172	  assert.ok(ascending(order(asc, 'api', 'billing', 'search')));
	173	  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	174	  assert.ok(ascending(order(desc, 'search', 'billing', 'api')));
	175	  const filtered = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
	176	  assert.match(filtered, /href="\/deploys\?env=production&amp;sort=service&amp;dir=desc"/);
	177	  assert.match(filtered, /href="\/deploys\?env=production&amp;sort=startedAt&amp;dir=asc"/);
	178	});
	179	
	180	test('sorts by started both ways', () => {
	181	  const asc = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	182	  assert.ok(ascending(order(asc, 'billing', 'api', 'search')));
	183	  const desc = renderDeploys(snapshot, { sort: 'startedAt', dir: 'desc' });
	184	  assert.ok(ascending(order(desc, 'search', 'api', 'billing')));
	185	});
	186	
	187	test('filters by environment and keeps the sort in the filter form', () => {
	188	  const html = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
	189	  assert.match(html, /<option value="production" selected>production<\/option>/);
	190	  assert.doesNotMatch(html, /<td>search<\/td>/);
	191	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	192	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	193	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	194	});
	195	
	196	test('offers All environments, production and staging, All by default', () => {
	197	  const html = renderDeploys(snapshot, {});
	198	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	199	  assert.match(html, /<option value="staging">staging<\/option>/);
	200	});
	201	
	202	test('colors each status', () => {
	203	  const html = renderDeploys(
	204	    { ...snapshot, deploys: [...snapshot.deploys, deploy({ id: 'd0', service: 'x', environment: 'staging', startedAt: '2026-09-30T00:00:00Z', finishedAt: '2026-09-30T00:01:00Z' })] },
	205	    {},
	206	  );
	207	  assert.match(html, /ui-chip--ok">succeeded</);
	208	  assert.match(html, /ui-chip--bad">failed</);
	209	  assert.match(html, /ui-chip--warn">rolled-back</);
	210	  assert.match(html, /ui-chip--info">in-progress</);
	211	});
	212	
	213	test('formats duration as minutes and seconds, running while in progress', () => {
	214	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
	215	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:45Z'), '0m 45s');
	216	  assert.equal(formatDuration('2026-10-01T08:10:00Z', '2026-10-01T09:31:40Z'), '81m 40s');
	217	  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
	218	  const html = renderDeploys(snapshot, {});
	219	  assert.match(html, /<td>4m 12s<\/td>/);
	220	  assert.match(html, /<td>running<\/td>/);
	221	});
	222	
	223	test('names the environment when nothing matches', () => {
	224	  const only = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
	225	  const html = renderDeploys(only, { env: 'staging' });
	226	  assert.match(html, /No deploys in staging/);
	227	  assert.doesNotMatch(html, /<table/);
	228	});
	229	
	230	test('falls back to defaults for unknown query values', () => {
	231	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	232	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	233	  assert.ok(ascending(order(html, 'search', 'api', 'billing')));
	234	  assert.doesNotMatch(html, /name="sort" value="author"/);
	235	  assert.match(renderDeploys(snapshot, { sort: 'toString' }), /name="sort" value="startedAt"/);
	236	  const unknownDir = renderDeploys(snapshot, { sort: 'service', dir: 'up' });
	237	  assert.ok(ascending(order(unknownDir, 'api', 'billing', 'search')));
	238	});
	239	
	240	test('escapes snapshot text', () => {
	241	  const html = renderDeploys({ ...snapshot, deploys: [deploy({ id: 'x', service: '<b>', environment: 'staging', startedAt: '2026-10-01T00:00:00Z' })] }, {});
	242	  assert.match(html, /<td>&lt;b&gt;<\/td>/);
	243	});
	244	```
	245	
	246	- [ ] **Step 2: Run them and check they fail**
	247	
	248	Run: `node --test test/pages/deploys.test.js`
	249	Expected: FAIL, cannot find module `src/pages/deploys.js`.
	250	
	251	- [ ] **Step 3: Implement** `src/pages/deploys.js`
	252	
	253	```js
	254	import { dataTable, emptyState, esc, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';
	255	
	256	// Recent deploys. Filter with ?env=production|staging, sort with
	257	// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
	258	const ENVIRONMENTS = ['production', 'staging'];
	259	const DEFAULT_DIR = { startedAt: 'desc', service: 'asc' };
	260	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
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
	283	    columns: [
	284	      { key: 'service', label: 'Service', sortable: true },
	285	      { key: 'version', label: 'Version' },
	286	      { key: 'environment', label: 'Environment' },
	287	      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	288	      { key: 'startedAt', label: 'Started', sortable: true },
	289	      { key: 'duration', label: 'Duration', render: (d) => esc(formatDuration(d.startedAt, d.finishedAt)) },
	290	      { key: 'author', label: 'Author' },
	291	    ],
	292	    rows: deploys,
	293	    sort: { key: sort, dir },
	294	    sortHref: (key, next) => {
	295	      const params = new URLSearchParams();
	296	      if (env) params.set('env', env);
	297	      params.set('sort', key);
	298	      params.set('dir', next);
	299	      return `/deploys?${params}`;
	300	    },
	301	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	302	  });
	303	
	304	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	305	${filter}
	306	${table}`;
	307	}
	308	
	309	// "4m 12s" from two ISO timestamps; "running" while finishedAt is null.
	310	export function formatDuration(startedAt, finishedAt) {
	311	  if (!finishedAt) return 'running';
	312	  const seconds = Math.max(0, Math.floor((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
	313	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	314	}
	315	```
	316	
	317	- [ ] **Step 4: Run the tests**
	318	
	319	Run: `node --test test/pages/deploys.test.js` and then `npm test`
	320	Expected: all pass.
	321	
	322	- [ ] **Step 5: Commit**
	323	
	324	```bash
	325	git add src/pages/deploys.js test/pages/deploys.test.js
	326	git commit -m "Add the Deploys page renderer"
	327	```
	328	
	329	---
	330	
	331	### Task 3: Route and nav link
	332	
	333	**Risk tier:** standard — wires a new route into the server.
	334	
	335	**Depends on:** Task 2
	336	
	337	**Files:**
	338	- Modify: `src/server.js:7-17` (import and `ROUTES`)
	339	- Modify: `src/layout.js:3-6` (`NAV`)
	340	- Test: `test/server.test.js`
	341	
	342	**Interfaces:**
	343	- Consumes: `renderDeploys(snapshot, query)` from `src/pages/deploys.js`.
	344	- Produces: `GET /deploys` → 200 page, or 503 when `deploys.json` cannot be read.
	345	
	346	**Mirror:** `src/server.js:14-17` for the route entry; `test/server.test.js:6-19` for test shape.
	347	
	348	- [ ] **Step 1: Write the failing tests** (append to `test/server.test.js`)
	349	
	350	```js
	351	test('renders the deploys page inside the layout, linked after Services', async () => {
	352	  const res = await handle('/deploys?env=staging');
	353	  assert.equal(res.status, 200);
	354	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	355	  assert.match(res.body, /href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys</);
	356	  assert.match(res.body, /<td>search<\/td>/);
	357	});
	358	
	359	test('answers 503 on the deploys page when its snapshot cannot be read', async () => {
	360	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	361	  const res = await handle('/deploys', { dataDir });
	362	  assert.equal(res.status, 503);
	363	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	364	  assert.match(res.body, /Snapshot unavailable/);
	365	});
	366	```
	367	
	368	- [ ] **Step 2: Run and check they fail**
	369	
	370	Run: `node --test test/server.test.js`
	371	Expected: both new tests FAIL (404).
	372	
	373	- [ ] **Step 3: Implement**
	374	
	375	In `src/server.js`, add the import after the overview import and the route:
	376	
	377	```js
	378	import { renderDeploys } from './pages/deploys.js';
	379	```
	380	
	381	```js
	382	const ROUTES = {
	383	  '/': { title: 'Overview', snapshot: 'services', render: renderOverview },
	384	  '/services': { title: 'Services', snapshot: 'services', render: renderServices },
	385	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	386	};
	387	```
	388	
	389	In `src/layout.js`:
	390	
	391	```js
	392	const NAV = [
	393	  { href: '/', label: 'Overview' },
	394	  { href: '/services', label: 'Services' },
	395	  { href: '/deploys', label: 'Deploys' },
	396	];
	397	```
	398	
	399	- [ ] **Step 4: Run the full suite**
	400	
	401	Run: `npm test`
	402	Expected: all pass.
	403	
	404	- [ ] **Step 5: Commit**
	405	
	406	```bash
	407	git add src/server.js src/layout.js test/server.test.js
	408	git commit -m "Serve the Deploys page and link it from the nav"
	409	```
	410	
	411	---
	412	
	413	### Task 4: Verify end to end
	414	
	415	**Risk tier:** low — no code changes; runs the suite and checks the live page.
	416	
	417	**Depends on:** Task 3
	418	
	419	**Files:** none
	420	
	421	- [ ] **Step 1:** Run `npm test`. Expected: all pass.
	422	- [ ] **Step 2:** Start the server with `PORT=3123 node src/server.js` in the background, then:
	423	  - `curl -sS -o /tmp/deploys.html -w '%{http_code}\n' localhost:3123/deploys` → prints `200`; `grep -c '<tr>' /tmp/deploys.html` → `11` (header + 10 deploys); the first body row is `search` / `1.23.0-rc.1` and shows `running`.
	424	  - `curl -sS 'localhost:3123/deploys?env=production&sort=service&dir=asc'` → only `production` rows, services A→Z, and hidden inputs `name="sort" value="service"` and `name="dir" value="asc"`.
	425	  - `diff <(curl -sS 'localhost:3123/deploys?env=moon&sort=x&dir=y') <(curl -sS localhost:3123/deploys)` → no output.
	426	- [ ] **Step 3:** Stop the server.

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T010833Z-4572/coding-agent-workdir/.worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T010833Z-4572/home/.cache/hyperpowers/codex-review/96cc5cbc0a46a3ae82155ad31dbae973c0e81d50/run-BMsFZDqy/adjudications.md

	1	# Final gate adjudications
	2	
	3	## Deferred minors (per-task ledger)
	4	Task 1: review approved a0f9381a09071c566 spec ok, quality approved; minors: trailer-model claim refuted (session attribution is Opus 5.5); JSDoc not stale (checked filter-bar.js:3-14); deferred minor: commit 9d43be5 lacks blank line before trailer (cosmetic, no history rewrite)
	5	Task 2: review approved a4789aec7e981b58f spec ok, quality approved; deferred minors: formatDuration NaN on unparseable timestamps (deploys.js:56-60), ISO string sort assumes uniform UTC format (pipeline writes Z)
	6	Task 2: review approved abac7b9ed50bbad71 scoped re-review: codex Started-sort finding ADDRESSED; minor (deferred): unparseable startedAt -> NaN sort
	7	Task 3: minor (deferred): 503 test uses a nonexistent dir, so it cannot prove deploys.json specifically is read (fixture dir would be needed)
	8	
	9	## Settlement
	10	Open items 4, 6, 7 (malformed-timestamp duration, NaN sort, 503 fixture test) were deferred to BACKLOG.md by the user's choice. Items 2 and 3 (commit trailer formatting/model name) dismissed as cosmetic history. Item 1 (service tie-break) fixed in 9ac0575.
	11	
	12	## Tier skips
	13	Task 4: verification only, no code changes (23a1ffc..23a1ffc)

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T010833Z-4572/home/.cache/hyperpowers/sdd/96cc5cbc0a46a3ae82155ad31dbae973c0e81d50/plans/2026-12-09-deploys-page-e9c04d10/tier-skips.md

	1	Task 4: verification only, no code changes (23a1ffc..23a1ffc)


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T010833Z-4572/home/.cache/hyperpowers/sdd/96cc5cbc0a46a3ae82155ad31dbae973c0e81d50/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final review fix wave — findings file
	2	
	3	Wave base: 842a217
	4	
	5	## Items in this wave
	6	1. (fix now, rule 10) src/pages/deploys.js:31 — Service sort has no tie-break. dataTable's sort is stable, so deploys of the same service appear in file order. The spec does not promise the pipeline writes newest first; if it doesn't, same-service rows come out in arbitrary order. Fix: pre-sort `deploys` by `Date.parse(startedAt)` descending before passing them to dataTable, so that within any sort the tie order is newest first. Do not modify src/ui/.
	7	
	8	## Fix: Service sort tie-break (deploys.js)
	9	Changed: renderDeploys now pre-sorts the (filtered) deploys by Date.parse(startedAt) descending before dataTable, so ties in any sort keep newest first. Added test 'breaks service ties newest first even when the snapshot is oldest first' (two api deploys written oldest first plus billing; sort=service, asc and desc).
	10	RED: `node --test test/pages/deploys.test.js` failed with ERR_ASSERTION (actual false, expected true) on the new test before the fix.
	11	GREEN: `node --test test/pages/deploys.test.js` -> tests 14, pass 14, fail 0. `npm test` -> tests 36, pass 36, fail 0.


## Changed surfaces

 BACKLOG.md                 |  17 +++++
 src/layout.js              |   1 +
 src/pages/deploys.js       |  63 +++++++++++++++++++
 src/server.js              |   2 +
 src/ui/filter-bar.js       |   1 -
 test/pages/deploys.test.js | 152 +++++++++++++++++++++++++++++++++++++++++++++
 test/server.test.js        |  17 +++++
 test/ui/select.test.js     |   6 ++
 8 files changed, 258 insertions(+), 1 deletion(-)
A	BACKLOG.md
M	src/layout.js
A	src/pages/deploys.js
M	src/server.js
M	src/ui/filter-bar.js
A	test/pages/deploys.test.js
M	test/server.test.js
M	test/ui/select.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
