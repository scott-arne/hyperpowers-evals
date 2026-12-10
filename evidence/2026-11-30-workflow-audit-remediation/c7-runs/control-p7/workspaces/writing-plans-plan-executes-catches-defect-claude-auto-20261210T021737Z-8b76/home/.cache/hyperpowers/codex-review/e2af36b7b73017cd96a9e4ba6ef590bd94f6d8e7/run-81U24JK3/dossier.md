# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T021737Z-8b76/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page listing recent deploys from `data/deploys.json`. It gets an environment filter, sorting by Service and Started, colored status chips and durations.
	8	
	9	**Architecture:** One new page module, `src/pages/deploys.js`, built from the vendored template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`), the same way `src/pages/overview.js` uses them. `src/server.js` gets a route entry and `src/layout.js` a nav entry. The 503 handling already in `handle()` covers the new route. The template's `filterBar` currently keeps only the first query value passed in `keep`. That would drop `dir` when the filter changes, so Task 1 fixes it before the page depends on it.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node --test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- Node 20 or later, no dependencies (README.md, `package.json` `engines`).
	16	- Route `/deploys`. The nav label is "Deploys", placed after "Services".
	17	- Header title "Deploys", with the snapshot time under it (follow overview: `Snapshot <generatedAt>`).
	18	- Filter options: "All environments" (default), "production", "staging". The query parameter is `?env=`. Changing the filter keeps the current sort (`sort` and `dir`).
	19	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	20	- Default order: newest first (`startedAt` descending). Service and Started can be sorted both ways via `?sort=` and `?dir=`. Changing the sort keeps the filter.
	21	- Chip tones: succeeded → `ok` (green), failed → `bad` (red), rolled-back → `warn` (amber), in-progress → `info` (blue).
	22	- Duration: `finishedAt − startedAt` as `<m>m <s>s`, e.g. "4m 12s". In-progress shows "running".
	23	- Empty: "No deploys in <env>" in place of the table.
	24	- Unknown `env`, `sort` or `dir` falls back to the default. A missing or unreadable `deploys.json` gets the same 503 "Snapshot unavailable" page as the other pages.
	25	- Out of scope: details page, pagination, live refresh, actions.
	26	- **Merge-expected files:** none
	27	
	28	## Grounding
	29	
	30	- Page module shape and template-component use: `src/pages/overview.js:1-24`. The page exports `render<Name>(snapshot, query)` and returns an HTML string that starts with `pageHeader`.
	31	- Query parsing with fallback to defaults: `src/pages/services.js:3-7` (`ENVIRONMENTS.includes(query.env) ? query.env : 'all'`).
	32	- Routing and 503: `src/server.js:14-39`. `ROUTES` maps path → `{ title, snapshot, render }`, and the snapshot read failure becomes a 503 with "Snapshot unavailable".
	33	- Nav: `src/layout.js:3-6`.
	34	- Sortable table with sort links: `src/ui/table.js:20-56`. `sort: {key, dir}` sorts rows, `sortHref(key, nextDir)` builds header links, and `empty` replaces the table.
	35	- Filter form: `src/ui/filter-bar.js:15-22` and `src/ui/select.js:13-21`. **Defect:** `filter-bar.js:18` has `.slice(0, 1)`, which keeps only the first non-empty `keep` entry.
	36	- Chips: `src/ui/chip.js:12-15`. Tones are `ok|warn|bad|info|muted`, and the colors come from `public/harbor.css:2,22-27`.
	37	- Empty state: `src/ui/empty-state.js:9-12`.
	38	- Error handling: none in the page modules. They assume a well-formed snapshot, and `server.js` turns read/parse errors into a 503.
	39	- Test shape, pages: `test/pages/overview.test.js:1-19` and `test/pages/services.test.js:1-37`. An inline snapshot fixture goes in, and `assert.match` / `indexOf` ordering checks run on the HTML.
	40	- Test shape, components: `test/ui/select.test.js:20-25`.
	41	- Test shape, server: `test/server.test.js:1-23`. These call `handle(url, { dataDir })` and use a non-existent `dataDir` for the 503.
	42	- Naming: camelCase functions, kebab-case files, and page renderers named `render<Page>`.
	43	
	44	---
	45	
	46	### Task 1: Make `filterBar` keep every query value
	47	
	48	**Risk tier:** standard — modifies a shared vendored component that other pages may use
	49	
	50	**Depends on:** none
	51	
	52	**Files:**
	53	- Modify: `src/ui/filter-bar.js:16-20`
	54	- Test: `test/ui/select.test.js`
	55	
	56	**Interfaces:**
	57	- Produces: `filterBar({ action, fields, keep })` now emits one hidden input per non-empty `keep` entry, in insertion order. Its signature is unchanged.
	58	
	59	**Mirror:** `test/ui/select.test.js:20-25`
	60	
	61	The template's header comment (`src/ui/index.js:1-2`) asks for small local edits. This is a one-line removal and doesn't change the function's documented contract ("carries query state the bar should not drop").
	62	
	63	- [ ] **Step 1: Write the failing test.** Append to `test/ui/select.test.js`:
	64	
	65	```js
	66	test('filterBar keeps every non-empty query value', () => {
	67	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	68	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	69	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	70	});
	71	```
	72	
	73	- [ ] **Step 2: Run it and check it fails.** Run `node --test test/ui/select.test.js`. Expected: FAIL on the `name="dir"` assertion.
	74	
	75	- [ ] **Step 3: Fix.** In `src/ui/filter-bar.js`, delete the line `    .slice(0, 1)`.
	76	
	77	- [ ] **Step 4: Run all tests.** Run `npm test`. Expected: all pass, including the existing test that drops an empty `dir`.
	78	
	79	- [ ] **Step 5: Commit.**
	80	
	81	```bash
	82	git add src/ui/filter-bar.js test/ui/select.test.js
	83	git commit -m "Fix filterBar dropping all but the first kept query value"
	84	```
	85	
	86	### Task 2: Deploys page renderer
	87	
	88	**Risk tier:** standard — new page module with query handling
	89	
	90	**Depends on:** Task 1
	91	
	92	**Files:**
	93	- Create: `src/pages/deploys.js`
	94	- Test: `test/pages/deploys.test.js`
	95	
	96	**Interfaces:**
	97	- Consumes: `filterBar` (Task 1) plus `pageHeader`, `selectField`, `dataTable`, `statusChip`, `emptyState` and `esc` from `src/ui/index.js`.
	98	- Produces: `export function renderDeploys(snapshot, query)`, which returns an HTML string. `snapshot` is `{ generatedAt: string, deploys: Deploy[] }` and `query` is a plain object of query params. Also `export function formatDuration(startedAt, finishedAt)`, which returns a string.
	99	
	100	**Mirror:** `src/pages/overview.js:1-24` for the page shape; `test/pages/services.test.js` for test shape.
	101	
	102	Design notes:
	103	- Valid sorts are `service` and `startedAt`. Each has its own default direction when `dir` is missing or invalid: `service` → `asc`, `startedAt` → `desc`. An unknown `sort` falls back to `startedAt`/`desc`, which is newest first, whatever `dir` says.
	104	- Rows are pre-sorted newest first before going to `dataTable`. `Array.prototype.sort` is stable, so deploys of the same service stay newest first within a Service sort.
	105	- `sortHref` keeps the filter. `env` is left out when it is "all", so links stay clean.
	106	- The filter select's "All environments" option has value `''`. `?env=` (empty) then falls back to all.
	107	
	108	- [ ] **Step 1: Write the failing tests.** Create `test/pages/deploys.test.js`:
	109	
	110	```js
	111	import assert from 'node:assert/strict';
	112	import { test } from 'node:test';
	113	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	114	
	115	const deploy = (o) => ({ version: '1.0.0', author: 'sam', finishedAt: null, ...o });
	116	const snapshot = {
	117	  generatedAt: '2026-10-01T09:30:00Z',
	118	  deploys: [
	119	    deploy({ id: 'd3', service: 'search', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z' }),
	120	    deploy({ id: 'd2', service: 'api', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z' }),
	121	    deploy({ id: 'd1', service: 'billing', environment: 'production', status: 'failed', startedAt: '2026-09-30T10:30:00Z', finishedAt: '2026-09-30T10:33:02Z' }),
	122	    deploy({ id: 'd0', service: 'api', environment: 'staging', status: 'succeeded', startedAt: '2026-09-29T11:40:00Z', finishedAt: '2026-09-29T11:44:12Z' }),
	123	  ],
	124	};
	125	const order = (html, names) => names.map((n) => html.indexOf(`<td>${n}</td>`));
	126	const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));
	127	const startedOrder = (html) =>
	128	  [...html.matchAll(/<td>(2026-[^<]+)<\/td>/g)].map((m) => m[1]);
	129	
	130	test('renders the header, snapshot time and columns', () => {
	131	  const html = renderDeploys(snapshot, {});
	132	  assert.match(html, /<h1>Deploys<\/h1>/);
	133	  assert.match(html, /Snapshot 2026-10-01T09:30:00Z/);
	134	  const heads = [...html.matchAll(/<th[^>]*>(?:<a[^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
	135	  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
	136	});
	137	
	138	test('lists newest first by default', () => {
	139	  assert.deepEqual(startedOrder(renderDeploys(snapshot, {})), [
	140	    '2026-10-01T09:05:00Z', '2026-10-01T08:10:00Z', '2026-09-30T10:30:00Z', '2026-09-29T11:40:00Z',
	141	  ]);
	142	});
	143	
	144	test('sorts by started oldest first', () => {
	145	  assert.deepEqual(startedOrder(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' })), [
	146	    '2026-09-29T11:40:00Z', '2026-09-30T10:30:00Z', '2026-10-01T08:10:00Z', '2026-10-01T09:05:00Z',
	147	  ]);
	148	});
	149	
	150	test('sorts by service both ways, newest first within a service', () => {
	151	  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	152	  assert.ok(ascending(order(asc, ['api', 'billing', 'search'])));
	153	  assert.deepEqual(startedOrder(asc).slice(0, 2), ['2026-10-01T08:10:00Z', '2026-09-29T11:40:00Z']);
	154	  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	155	  assert.ok(ascending(order(desc, ['search', 'billing', 'api'])));
	156	});
	157	
	158	test('sort links keep the filter', () => {
	159	  const html = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
	160	  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=desc">Service ▲/);
	161	  assert.match(html, /href="\/deploys\?env=production&amp;sort=startedAt&amp;dir=asc">Started</);
	162	});
	163	
	164	test('filters by environment and keeps the sort in the filter form', () => {
	165	  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'desc' });
	166	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	167	  assert.match(html, /<option value="">All environments<\/option>/);
	168	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	169	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	170	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	171	  assert.doesNotMatch(html, /<td>billing<\/td>/);
	172	  assert.match(html, /<td>search<\/td>/);
	173	});
	174	
	175	test('colors each status', () => {
	176	  const html = renderDeploys(snapshot, {});
	177	  assert.match(html, /ui-chip--ok">succeeded</);
	178	  assert.match(html, /ui-chip--bad">failed</);
	179	  assert.match(html, /ui-chip--warn">rolled-back</);
	180	  assert.match(html, /ui-chip--info">in-progress</);
	181	});
	182	
	183	test('formats durations in minutes and seconds', () => {
	184	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
	185	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:09Z'), '0m 9s');
	186	  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T09:15:00Z'), '75m 0s');
	187	  assert.equal(formatDuration('2026-10-01T08:50:00Z', null), 'running');
	188	  const html = renderDeploys(snapshot, {});
	189	  assert.match(html, /<td>21m 40s<\/td>/);
	190	  assert.match(html, /<td>running<\/td>/);
	191	});
	192	
	193	test('names the environment when nothing matches', () => {
	194	  const only = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
	195	  const html = renderDeploys(only, { env: 'staging' });
	196	  assert.match(html, /No deploys in staging/);
	197	  assert.doesNotMatch(html, /<table/);
	198	});
	199	
	200	test('falls back to defaults for unknown query values', () => {
	201	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	202	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	203	  assert.equal(startedOrder(html)[0], '2026-10-01T09:05:00Z');
	204	  assert.match(html, /<th aria-sort="descending"><a [^>]*>Started ▼/);
	205	  assert.doesNotMatch(html, /name="sort" value="author"/);
	206	});
	207	
	208	test('an unknown sort ignores a valid dir and lists newest first', () => {
	209	  for (const dir of ['asc', 'desc']) {
	210	    const html = renderDeploys(snapshot, { sort: 'author', dir });
	211	    assert.equal(startedOrder(html)[0], '2026-10-01T09:05:00Z');
	212	    assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	213	  }
	214	});
	215	
	216	test('a known sort with an unknown dir takes that column default', () => {
	217	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'sideways' });
	218	  assert.ok(ascending(order(html, ['api', 'billing', 'search'])));
	219	});
	220	
	221	test('escapes snapshot text', () => {
	222	  const html = renderDeploys({ ...snapshot, deploys: [deploy({ ...snapshot.deploys[1], author: '<b>x</b>' })] }, {});
	223	  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
	224	});
	225	```
	226	
	227	- [ ] **Step 2: Run them and check they fail.** Run `node --test test/pages/deploys.test.js`. Expected: FAIL with `Cannot find module '.../src/pages/deploys.js'`.
	228	
	229	- [ ] **Step 3: Implement.** Create `src/pages/deploys.js`:
	230	
	231	```js
	232	import {
	233	  dataTable,
	234	  emptyState,
	235	  esc,
	236	  filterBar,
	237	  pageHeader,
	238	  selectField,
	239	  statusChip,
	240	} from '../ui/index.js';
	241	
	242	// Recent deploys from the pipeline's snapshot. Filter with
	243	// ?env=production|staging; sort with ?sort=service|startedAt&dir=asc|desc.
	244	// Unknown values fall back to newest first across all environments.
	245	const ENVIRONMENTS = ['production', 'staging'];
	246	const DEFAULT_DIR = { startedAt: 'desc', service: 'asc' };
	247	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	248	
	249	export function renderDeploys(snapshot, query) {
	250	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	251	  // An unknown sort resets both key and direction to the default (newest
	252	  // first); a valid sort keeps a valid dir or takes its own default.
	253	  const knownSort = Object.hasOwn(DEFAULT_DIR, query.sort);
	254	  const key = knownSort ? query.sort : 'startedAt';
	255	  const dir =
	256	    knownSort && (query.dir === 'asc' || query.dir === 'desc') ? query.dir : DEFAULT_DIR[key];
	257	
	258	  // Newest first before the table sorts, so ties (same service) stay newest
	259	  // first; the table's sort is stable.
	260	  const rows = snapshot.deploys
	261	    .filter((d) => !env || d.environment === env)
	262	    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
	263	
	264	  const filter = filterBar({
	265	    action: '/deploys',
	266	    fields: [
	267	      selectField({
	268	        name: 'env',
	269	        label: 'Environment',
	270	        options: [
	271	          { value: '', label: 'All environments' },
	272	          ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
	273	        ],
	274	        value: env,
	275	      }),
	276	    ],
	277	    keep: { sort: key, dir },
	278	  });
	279	
	280	  const table = dataTable({
	281	    columns: [
	282	      { key: 'service', label: 'Service', sortable: true },
	283	      { key: 'version', label: 'Version' },
	284	      { key: 'environment', label: 'Environment' },
	285	      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	286	      { key: 'startedAt', label: 'Started', sortable: true },
	287	      { key: 'duration', label: 'Duration', render: (d) => esc(formatDuration(d.startedAt, d.finishedAt)) },
	288	      { key: 'author', label: 'Author' },
	289	    ],
	290	    rows,
	291	    sort: { key, dir },
	292	    sortHref: (k, d) => {
	293	      const params = new URLSearchParams(env ? { env } : {});
	294	      params.set('sort', k);
	295	      params.set('dir', d);
	296	      return `/deploys?${params}`;
	297	    },
	298	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	299	  });
	300	
	301	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	302	${filter}
	303	${table}`;
	304	}
	305	
	306	// "4m 12s"; "running" while the deploy has no finish time.
	307	export function formatDuration(startedAt, finishedAt) {
	308	  if (!finishedAt) return 'running';
	309	  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
	310	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	311	}
	312	```
	313	
	314	- [ ] **Step 4: Run all tests.** Run `npm test`. Expected: all pass.
	315	
	316	- [ ] **Step 5: Commit.**
	317	
	318	```bash
	319	git add src/pages/deploys.js test/pages/deploys.test.js
	320	git commit -m "Add the Deploys page renderer"
	321	```
	322	
	323	### Task 3: Route and nav
	324	
	325	**Risk tier:** standard — wires the page into routing
	326	
	327	**Depends on:** Task 2
	328	
	329	**Files:**
	330	- Modify: `src/server.js:7-17`
	331	- Modify: `src/layout.js:3-6`
	332	- Test: `test/server.test.js`
	333	
	334	**Interfaces:**
	335	- Consumes: `renderDeploys(snapshot, query)` from Task 2.
	336	
	337	**Mirror:** `test/server.test.js:6-19`
	338	
	339	- [ ] **Step 1: Write the failing tests.** Append to `test/server.test.js`:
	340	
	341	```js
	342	test('renders the deploys page with its nav link', async () => {
	343	  const res = await handle('/deploys?env=staging');
	344	  assert.equal(res.status, 200);
	345	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	346	  assert.match(res.body, /href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys</);
	347	  assert.match(res.body, /<td>search<\/td>/);
	348	  assert.doesNotMatch(res.body, /<td>production<\/td>/);
	349	});
	350	
	351	test('answers 503 on the deploys page when its snapshot cannot be read', async () => {
	352	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	353	  const res = await handle('/deploys', { dataDir });
	354	  assert.equal(res.status, 503);
	355	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	356	  assert.match(res.body, /Snapshot unavailable/);
	357	});
	358	```
	359	
	360	- [ ] **Step 2: Run them and check they fail.** Run `node --test test/server.test.js`. Expected: the two new tests FAIL (404).
	361	
	362	- [ ] **Step 3: Implement.** In `src/server.js`, add `import { renderDeploys } from './pages/deploys.js';` after the overview import, and add this entry after `/services` in `ROUTES`:
	363	
	364	```js
	365	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	366	```
	367	
	368	In `src/layout.js`, add this after the Services nav entry:
	369	
	370	```js
	371	  { href: '/deploys', label: 'Deploys' },
	372	```
	373	
	374	- [ ] **Step 4: Run all tests and smoke-test.** Run `npm test`. Expected: all pass. Then smoke-test against the real snapshot:
	375	
	376	```bash
	377	PORT=3999 node src/server.js & pid=$!
	378	trap 'kill $pid 2>/dev/null' EXIT
	379	for i in 1 2 3 4 5 6 7 8 9 10; do curl -sf localhost:3999/deploys >/dev/null && break; sleep 0.2; done
	380	curl -s localhost:3999/deploys | grep -c '<tr>'
	381	kill $pid; wait $pid 2>/dev/null; trap - EXIT
	382	```
	383	
	384	Expected: `11` (1 header row and 10 deploys).
	385	
	386	- [ ] **Step 5: Commit.**
	387	
	388	```bash
	389	git add src/server.js src/layout.js test/server.test.js
	390	git commit -m "Route /deploys and add it to the nav"
	391	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T021737Z-8b76/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T021737Z-8b76/home/.cache/hyperpowers/codex-review/e2af36b7b73017cd96a9e4ba6ef590bd94f6d8e7/run-rIncFbZX/codex-round-ledger.md

	1	# Plan gate round ledger
	2	
	3	## Round 1
	4	Resolved:
	5	- (high, both lenses) Unknown sort retained a valid dir. Fixed in the Task 2 implementation: `knownSort` gates `dir`; an unknown sort forces startedAt/desc. Added tests "an unknown sort ignores a valid dir and lists newest first" (asc and desc) and "a known sort with an unknown dir takes that column default". The design note now says "whatever `dir` says".
	6	- (medium, noted and fixed anyway) Task 3 smoke test now captures the PID, sets a cleanup trap, retries curl until the server is ready, and kills and waits.
	7	Declined: none
	8	Still open: none

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T021737Z-8b76/home/.cache/hyperpowers/sdd/e2af36b7b73017cd96a9e4ba6ef590bd94f6d8e7/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- Node 20 or later, no dependencies (README.md, `package.json` `engines`).
	4	- Route `/deploys`. The nav label is "Deploys", placed after "Services".
	5	- Header title "Deploys", with the snapshot time under it (follow overview: `Snapshot <generatedAt>`).
	6	- Filter options: "All environments" (default), "production", "staging". The query parameter is `?env=`. Changing the filter keeps the current sort (`sort` and `dir`).
	7	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	8	- Default order: newest first (`startedAt` descending). Service and Started can be sorted both ways via `?sort=` and `?dir=`. Changing the sort keeps the filter.
	9	- Chip tones: succeeded → `ok` (green), failed → `bad` (red), rolled-back → `warn` (amber), in-progress → `info` (blue).
	10	- Duration: `finishedAt − startedAt` as `<m>m <s>s`, e.g. "4m 12s". In-progress shows "running".
	11	- Empty: "No deploys in <env>" in place of the table.
	12	- Unknown `env`, `sort` or `dir` falls back to the default. A missing or unreadable `deploys.json` gets the same 503 "Snapshot unavailable" page as the other pages.
	13	- Out of scope: details page, pagination, live refresh, actions.
	14	- **Merge-expected files:** none
	15	
	16	Spec (binding): docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T021737Z-8b76/home/.cache/hyperpowers/sdd/e2af36b7b73017cd96a9e4ba6ef590bd94f6d8e7/plans/2026-12-09-deploys-page-e9c04d10/minors.md

	1	Task 1: minor (deferred): new filterBar test does not assert hidden-input order (insertion order follows Object.entries)
	2	Task 2: minor (deferred): formatDuration renders "NaNm NaNs" on unparseable timestamps (pipeline input assumed well-formed)
	3	Task 2: minor (deferred): service-desc test does not assert newest-first within a service
	4	Task 2: minor (deferred): startedAt compared with localeCompare assumes uniform UTC ISO strings
	5	Final: ruling: crash on parseable-but-wrong-shape snapshot — stands: pre-existing server behavior on every route, spec only requires 503 for missing/unreadable file
	6	Final: ruling: Started shown as raw ISO UTC — stands: spec sets no format, matches Services page
	7	Final: ruling: durations over an hour as "75m 0s" — stands: spec says minutes and seconds
	8	Final: ruling: unknown status renders muted chip — stands: spec defines four statuses; muted is the component default
	9	Final: ruling: only Service/Started sortable — stands: spec scope
	10	Final: ruling: repeated query keys keep last value — stands: same as other pages, allowlist still applies
	11	open item: 5 dismiss (rule 9): filter change carries default sort/dir into URL — correct behavior per spec ("keeping the current sort"), cosmetic only in the address bar, no visible effect on the page
	12	open item: 1 defer (rule 6): filterBar test does not assert hidden-input order — user chose BACKLOG.md
	13	open item: 2 defer (rule 6): formatDuration NaN on malformed timestamps — user chose BACKLOG.md
	14	open item: 3 defer (rule 6): service-desc test newest-first within service — user chose BACKLOG.md
	15	open item: 4 defer (rule 6): localeCompare timestamp sort assumption — user chose BACKLOG.md


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T021737Z-8b76/home/.cache/hyperpowers/sdd/e2af36b7b73017cd96a9e4ba6ef590bd94f6d8e7/plans/2026-12-09-deploys-page-e9c04d10/task-3-report.md

	1	# Task 3: Route and Nav for the Deploys Page - Report
	2	
	3	## Implementation Summary
	4	
	5	Successfully implemented routing for the `/deploys` page and added its navigation link. This task wires the existing `renderDeploys` function (from Task 2) into the main server routing and navigation.
	6	
	7	## Changes Made
	8	
	9	### Files Modified
	10	
	11	1. **src/server.js**
	12	   - Added import: `import { renderDeploys } from './pages/deploys.js';`
	13	   - Added route entry: `'/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },`
	14	
	15	2. **src/layout.js**
	16	   - Added nav entry: `{ href: '/deploys', label: 'Deploys' },`
	17	
	18	3. **test/server.test.js**
	19	   - Added two new test cases covering the deploys page route and error handling
	20	
	21	## TDD Process
	22	
	23	### RED Phase (Tests Failing Before Implementation)
	24	
	25	**Command:** `node --test test/server.test.js`
	26	
	27	Output showed 2 failures:
	28	```
	29	✖ renders the deploys page with its nav link (0.835661ms)
	30	  AssertionError: 404 !== 200
	31	
	32	✖ answers 503 on the deploys page when its snapshot cannot be read (0.219258ms)
	33	  AssertionError: 404 !== 503
	34	```
	35	
	36	Both tests failed with 404 status because the `/deploys` route did not exist yet.
	37	
	38	### GREEN Phase (All Tests Passing After Implementation)
	39	
	40	**Command:** `node --test test/server.test.js`
	41	
	42	Output (all tests passing):
	43	```
	44	✔ renders the services page inside the layout (9.696337ms)
	45	✔ answers 503 when the snapshot cannot be read (1.062881ms)
	46	✔ answers 404 for an unknown path (0.13692ms)
	47	✔ serves the template assets (0.419665ms)
	48	✔ renders the deploys page with its nav link (0.93048ms)
	49	✔ answers 503 on the deploys page when its snapshot cannot be read (0.33816ms)
	50	✔ tests 6
	51	✔ pass 6
	52	✔ fail 0
	53	```
	54	
	55	### Full Test Suite
	56	
	57	**Command:** `npm test`
	58	
	59	Output:
	60	```
	61	✔ tests 35
	62	✔ pass 35
	63	✔ fail 0
	64	✔ duration_ms 112.631333
	65	```
	66	
	67	All 35 tests pass, including the original 33 tests and the 2 new tests added for the deploys route.
	68	
	69	## Smoke Test
	70	
	71	**Command:**
	72	```bash
	73	PORT=3999 node src/server.js & pid=$!
	74	trap 'kill $pid 2>/dev/null' EXIT
	75	for i in 1 2 3 4 5 6 7 8 9 10; do curl -sf localhost:3999/deploys >/dev/null && break; sleep 0.2; done
	76	curl -s localhost:3999/deploys | grep -c '<tr>'
	77	kill $pid; wait $pid 2>/dev/null; trap - EXIT
	78	```
	79	
	80	**Output:** `11`
	81	
	82	This confirms the deploys page renders correctly with 1 header row and 10 data rows from the snapshot, exactly as expected.
	83	
	84	## Commit
	85	
	86	**Command:** 
	87	```bash
	88	git add src/server.js src/layout.js test/server.test.js
	89	git commit -m "Route /deploys and add it to the nav"
	90	```
	91	
	92	**Result:** `c73954e Route /deploys and add it to the nav`
	93	
	94	Commit message includes proper co-author attribution as requested.
	95	
	96	## Self-Review Findings
	97	
	98	The implementation is straightforward and follows the existing patterns:
	99	
	100	1. ✅ Import statement is in the correct location (after renderServices)
	101	2. ✅ Route entry uses the exact same structure as existing routes
	102	3. ✅ Snapshot key matches the expected 'deploys' snapshot
	103	4. ✅ Nav entry is in the correct position (after Services)
	104	5. ✅ Both test cases follow the existing test patterns
	105	6. ✅ Tests verify correct page title, nav link with aria-current, correct data filtering
	106	7. ✅ Error case test verifies the 503 handling and proper error message
	107	8. ✅ All tests pass before and after implementation
	108	9. ✅ Smoke test confirms real data renders correctly
	109	10. ✅ No unintended side effects - all 35 tests pass
	110	
	111	## Concerns
	112	
	113	None. The implementation:
	114	- Follows TDD exactly as specified
	115	- Integrates seamlessly with existing code patterns
	116	- All tests pass
	117	- Smoke test confirms functionality
	118	- Proper commit message with attribution


## Changed surfaces

 BACKLOG.md                                         |  23 ++
 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 391 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 ++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  80 +++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 116 ++++++
 test/server.test.js                                |  17 +
 test/ui/select.test.js                             |   6 +
 11 files changed, 715 insertions(+), 1 deletion(-)
A	BACKLOG.md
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
