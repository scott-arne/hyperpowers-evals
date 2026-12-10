# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T021737Z-8b76/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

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
	103	- Valid sorts are `service` and `startedAt`. Each has its own default direction when `dir` is missing or invalid: `service` → `asc`, `startedAt` → `desc`. An unknown `sort` falls back to `startedAt`/`desc`, which is newest first.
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
	208	test('escapes snapshot text', () => {
	209	  const html = renderDeploys({ ...snapshot, deploys: [deploy({ ...snapshot.deploys[1], author: '<b>x</b>' })] }, {});
	210	  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
	211	});
	212	```
	213	
	214	- [ ] **Step 2: Run them and check they fail.** Run `node --test test/pages/deploys.test.js`. Expected: FAIL with `Cannot find module '.../src/pages/deploys.js'`.
	215	
	216	- [ ] **Step 3: Implement.** Create `src/pages/deploys.js`:
	217	
	218	```js
	219	import {
	220	  dataTable,
	221	  emptyState,
	222	  esc,
	223	  filterBar,
	224	  pageHeader,
	225	  selectField,
	226	  statusChip,
	227	} from '../ui/index.js';
	228	
	229	// Recent deploys from the pipeline's snapshot. Filter with
	230	// ?env=production|staging; sort with ?sort=service|startedAt&dir=asc|desc.
	231	// Unknown values fall back to newest first across all environments.
	232	const ENVIRONMENTS = ['production', 'staging'];
	233	const DEFAULT_DIR = { startedAt: 'desc', service: 'asc' };
	234	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	235	
	236	export function renderDeploys(snapshot, query) {
	237	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	238	  const key = Object.hasOwn(DEFAULT_DIR, query.sort) ? query.sort : 'startedAt';
	239	  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[key];
	240	
	241	  // Newest first before the table sorts, so ties (same service) stay newest
	242	  // first; the table's sort is stable.
	243	  const rows = snapshot.deploys
	244	    .filter((d) => !env || d.environment === env)
	245	    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
	246	
	247	  const filter = filterBar({
	248	    action: '/deploys',
	249	    fields: [
	250	      selectField({
	251	        name: 'env',
	252	        label: 'Environment',
	253	        options: [
	254	          { value: '', label: 'All environments' },
	255	          ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
	256	        ],
	257	        value: env,
	258	      }),
	259	    ],
	260	    keep: { sort: key, dir },
	261	  });
	262	
	263	  const table = dataTable({
	264	    columns: [
	265	      { key: 'service', label: 'Service', sortable: true },
	266	      { key: 'version', label: 'Version' },
	267	      { key: 'environment', label: 'Environment' },
	268	      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	269	      { key: 'startedAt', label: 'Started', sortable: true },
	270	      { key: 'duration', label: 'Duration', render: (d) => esc(formatDuration(d.startedAt, d.finishedAt)) },
	271	      { key: 'author', label: 'Author' },
	272	    ],
	273	    rows,
	274	    sort: { key, dir },
	275	    sortHref: (k, d) => {
	276	      const params = new URLSearchParams(env ? { env } : {});
	277	      params.set('sort', k);
	278	      params.set('dir', d);
	279	      return `/deploys?${params}`;
	280	    },
	281	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	282	  });
	283	
	284	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	285	${filter}
	286	${table}`;
	287	}
	288	
	289	// "4m 12s"; "running" while the deploy has no finish time.
	290	export function formatDuration(startedAt, finishedAt) {
	291	  if (!finishedAt) return 'running';
	292	  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
	293	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	294	}
	295	```
	296	
	297	- [ ] **Step 4: Run all tests.** Run `npm test`. Expected: all pass.
	298	
	299	- [ ] **Step 5: Commit.**
	300	
	301	```bash
	302	git add src/pages/deploys.js test/pages/deploys.test.js
	303	git commit -m "Add the Deploys page renderer"
	304	```
	305	
	306	### Task 3: Route and nav
	307	
	308	**Risk tier:** standard — wires the page into routing
	309	
	310	**Depends on:** Task 2
	311	
	312	**Files:**
	313	- Modify: `src/server.js:7-17`
	314	- Modify: `src/layout.js:3-6`
	315	- Test: `test/server.test.js`
	316	
	317	**Interfaces:**
	318	- Consumes: `renderDeploys(snapshot, query)` from Task 2.
	319	
	320	**Mirror:** `test/server.test.js:6-19`
	321	
	322	- [ ] **Step 1: Write the failing tests.** Append to `test/server.test.js`:
	323	
	324	```js
	325	test('renders the deploys page with its nav link', async () => {
	326	  const res = await handle('/deploys?env=staging');
	327	  assert.equal(res.status, 200);
	328	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	329	  assert.match(res.body, /href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys</);
	330	  assert.match(res.body, /<td>search<\/td>/);
	331	  assert.doesNotMatch(res.body, /<td>production<\/td>/);
	332	});
	333	
	334	test('answers 503 on the deploys page when its snapshot cannot be read', async () => {
	335	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	336	  const res = await handle('/deploys', { dataDir });
	337	  assert.equal(res.status, 503);
	338	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	339	  assert.match(res.body, /Snapshot unavailable/);
	340	});
	341	```
	342	
	343	- [ ] **Step 2: Run them and check they fail.** Run `node --test test/server.test.js`. Expected: the two new tests FAIL (404).
	344	
	345	- [ ] **Step 3: Implement.** In `src/server.js`, add `import { renderDeploys } from './pages/deploys.js';` after the overview import, and add this entry after `/services` in `ROUTES`:
	346	
	347	```js
	348	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	349	```
	350	
	351	In `src/layout.js`, add this after the Services nav entry:
	352	
	353	```js
	354	  { href: '/deploys', label: 'Deploys' },
	355	```
	356	
	357	- [ ] **Step 4: Run all tests and smoke-test.** Run `npm test`. Expected: all pass. Then run `PORT=3999 node src/server.js &` and `curl -s localhost:3999/deploys | grep -c '<tr>'`, then kill the server. Expected: 11 (1 header row and 10 deploys).
	358	
	359	- [ ] **Step 5: Commit.**
	360	
	361	```bash
	362	git add src/server.js src/layout.js test/server.test.js
	363	git commit -m "Route /deploys and add it to the nav"
	364	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T021737Z-8b76/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T021737Z-8b76/home/.cache/hyperpowers/codex-review/e2af36b7b73017cd96a9e4ba6ef590bd94f6d8e7/run-rIncFbZX/adjudications.md

	1	# Adjudications for the plan gate
	2	
	3	No spec-gate round ledger exists; the spec was approved by the user (Status: Approved).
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
	17	## Controller decision
	18	
	19	The vendored template component src/ui/filter-bar.js has `.slice(0, 1)` that keeps only the first `keep` entry; the spec requires the filter to keep the current sort (sort and dir). The plan fixes it in place (Task 1) as a one-line local edit, consistent with src/ui/index.js's "keep local edits small".


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
