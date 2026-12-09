# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-08-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page that lists recent deploys from `data/deploys.json`, with an environment filter, sortable Service and Started columns, colored status chips and a duration column.
	8	
	9	**Architecture:** One new page module, `src/pages/deploys.js`, built from the vendored template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). The server gets one more entry in its route table, which gives the page the existing 503 handling for free, and the layout gets a "Deploys" nav link.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node --test`.
	12	
	13	## Global Constraints
	14	
	15	- Route `/deploys`; nav link label "Deploys", placed after "Services".
	16	- Read-only. No details page, no pagination, no live refresh, no actions.
	17	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	18	- Default order: newest first (Started, descending).
	19	- Query parameters: `env` (`production` | `staging`; anything else means all), `sort` (`service` | `startedAt`), `dir` (`asc` | `desc`). Unknown values fall back to the default.
	20	- Filter dropdown options: "All environments" (default), "production", "staging". Changing the filter keeps the current sort and direction; changing the sort keeps the filter.
	21	- Status chip tones: succeeded → `ok` (green), failed → `bad` (red), rolled-back → `warn` (amber), in-progress → `info` (blue).
	22	- Duration: `finishedAt − startedAt` as "4m 12s"; an in-progress deploy shows "running".
	23	- Empty filter result: "No deploys in staging" (naming the chosen environment) in place of the table.
	24	- Missing or unreadable `deploys.json` → the shared 503 "Snapshot unavailable" page.
	25	- No new dependencies. Tests run with `npm test` (`node --test`).
	26	- `src/ui/` is vendored from the Harbor admin template: keep local edits there small (`src/ui/index.js:1-2`).
	27	
	28	**Merge-expected files:** none
	29	
	30	## Grounding
	31	
	32	- Page module shape, query fallback: `src/pages/services.js:3-7` — `ENVIRONMENTS` constant, `query.env` validated against it, unknown values fall back to the default.
	33	- Template components used together on a page: `src/pages/overview.js:1-23` — imports from `../ui/index.js`, `pageHeader` with `Snapshot ${generatedAt}` subtitle, `statusChip(label, tone)`.
	34	- Filter form that keeps other query state: `src/ui/filter-bar.js:15-22` — `keep` becomes hidden inputs. **Defect:** line 18 `.slice(0, 1)` keeps only the first non-empty entry, so a page that keeps both `sort` and `dir` silently drops `dir` when the filter changes. Task 1 fixes this.
	35	- Select field with auto-submit: `src/ui/select.js:13-21`.
	36	- Sortable table: `src/ui/table.js:20-69` — `columns[].value` sets the sort key, `sort: {key, dir}` sorts rows, `sortHref(key, dir)` builds header links, `empty` replaces the table when there are no rows. `Array.prototype.sort` is stable, so equal keys keep input order.
	37	- Empty state: `src/ui/empty-state.js:9-12`.
	38	- Routing and 503 handling: `src/server.js:14-39` — `ROUTES` maps a path to `{title, snapshot, render}`; `render(snapshot, query)` gets the query as a plain object; a failed snapshot read becomes a 503 with "Snapshot unavailable".
	39	- Nav: `src/layout.js:3-6` — `NAV` array of `{href, label}`.
	40	- Error handling: none needed in the page; the server already catches snapshot read failures (`src/server.js:27-37`).
	41	- Naming: page render functions are `render<Page>` (`renderOverview`, `renderServices`); test files mirror source paths under `test/`.
	42	- Page test shape: `test/pages/services.test.js:1-37` — inline snapshot fixture, assertions with `assert.match` and `indexOf` ordering.
	43	- Server test shape: `test/server.test.js:6-19` — `handle(url, { dataDir })`, a missing `dataDir` for the 503.
	44	- Component test shape: `test/ui/select.test.js:15-20`.
	45	
	46	---
	47	
	48	### Task 1: filterBar keeps every kept query value
	49	
	50	**Risk tier:** standard — changes a shared vendored component that the Deploys page's filter depends on.
	51	
	52	**Depends on:** none
	53	
	54	**Files:**
	55	- Modify: `src/ui/filter-bar.js:16-20`
	56	- Test: `test/ui/select.test.js`
	57	
	58	**Interfaces:**
	59	- Produces: `filterBar({ action, fields, keep })` emits one `<input type="hidden">` per `keep` entry whose value is neither `undefined` nor `''`, in `keep`'s key order. Signature unchanged.
	60	
	61	**Why:** the spec says changing the environment keeps the current sort. On this page the sort is two parameters, `sort` and `dir`. Today `filterBar` keeps only the first, so someone viewing Service Z→A who switches to staging loses `dir` and lands on Service A→Z. The `.slice(0, 1)` has no stated purpose in the docblock, which says `keep` "carries query state the bar should not drop".
	62	
	63	- [ ] **Step 1: Write the failing test** — append to `test/ui/select.test.js`:
	64	
	65	```js
	66	test('filterBar keeps every non-empty kept value', () => {
	67	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	68	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc"><\/form>$/);
	69	});
	70	```
	71	
	72	- [ ] **Step 2: Run it to verify it fails**
	73	
	74	Run: `node --test test/ui/select.test.js`
	75	Expected: FAIL on "filterBar keeps every non-empty kept value" (no `dir` input).
	76	
	77	- [ ] **Step 3: Remove the slice** — in `src/ui/filter-bar.js`, the body becomes:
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
	89	Expected: all tests pass, including the existing "filterBar carries kept query values in hidden inputs".
	90	
	91	- [ ] **Step 5: Commit**
	92	
	93	```bash
	94	git add src/ui/filter-bar.js test/ui/select.test.js
	95	git commit -m "Keep every kept value in filterBar, not just the first"
	96	```
	97	
	98	### Task 2: Render the Deploys page
	99	
	100	**Risk tier:** standard — new page module with query handling and its tests.
	101	
	102	**Depends on:** Task 1
	103	
	104	**Files:**
	105	- Create: `src/pages/deploys.js`
	106	- Test: `test/pages/deploys.test.js`
	107	
	108	**Interfaces:**
	109	- Consumes: `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`, `pageHeader` from `src/ui/index.js`; `filterBar` keeping both `sort` and `dir` (Task 1).
	110	- Produces: `export function renderDeploys(snapshot, query)` → HTML string. `snapshot` is `{ generatedAt: string, deploys: Deploy[] }`; `query` is a plain object of query parameters (may be `{}`). Also `export function formatDuration(startedAt, finishedAt)` → `string` ("4m 12s", or "running" when `finishedAt` is null).
	111	
	112	**Mirror:** `src/pages/services.js:3-7` for query validation; `src/pages/overview.js:1-23` for using the template components.
	113	
	114	- [ ] **Step 1: Write the failing tests** — create `test/pages/deploys.test.js`:
	115	
	116	```js
	117	import assert from 'node:assert/strict';
	118	import { test } from 'node:test';
	119	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	120	
	121	const snapshot = {
	122	  generatedAt: '2026-10-01T09:30:00Z',
	123	  deploys: [
	124	    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
	125	    { id: 'd-1', service: 'billing', version: '2.9.0', environment: 'production', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
	126	    { id: 'd-2', service: 'api', version: '3.14.2', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'dana' },
	127	    { id: 'd-0', service: 'api', version: '3.14.1', environment: 'production', status: 'succeeded', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:09:12Z', author: 'dana' },
	128	  ],
	129	};
	130	
	131	const order = (html) => [...html.matchAll(/<td>(\d[^<]*)<\/td>/g)].map((m) => m[1]);
	132	// Versions are unique in the fixture, so their order is the row order.
	133	const versions = (html) => order(html).filter((v) => /^\d+\.\d+\.\d+/.test(v));
	134	
	135	test('shows the header with the snapshot time', () => {
	136	  const html = renderDeploys(snapshot, {});
	137	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	138	});
	139	
	140	test('lists the columns in order, newest first by default', () => {
	141	  const html = renderDeploys(snapshot, {});
	142	  const heads = [...html.matchAll(/<th[^>]*>(?:<a[^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
	143	  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
	144	  assert.deepEqual(versions(html), ['1.23.0-rc.1', '3.14.2', '2.9.0', '3.14.1']);
	145	  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
	146	});
	147	
	148	test('sorts by service both ways, newest first within a service', () => {
	149	  assert.deepEqual(versions(renderDeploys(snapshot, { sort: 'service', dir: 'asc' })), ['3.14.2', '3.14.1', '2.9.0', '1.23.0-rc.1']);
	150	  assert.deepEqual(versions(renderDeploys(snapshot, { sort: 'service', dir: 'desc' })), ['1.23.0-rc.1', '2.9.0', '3.14.2', '3.14.1']);
	151	});
	152	
	153	test('sorts by started oldest first', () => {
	154	  assert.deepEqual(versions(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' })), ['3.14.1', '2.9.0', '3.14.2', '1.23.0-rc.1']);
	155	});
	156	
	157	test('filters by environment and keeps the sort in the filter form', () => {
	158	  const html = renderDeploys(snapshot, { env: 'production', sort: 'service', dir: 'asc' });
	159	  assert.match(html, /<option value="production" selected>production<\/option>/);
	160	  assert.doesNotMatch(html, /search/);
	161	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
	162	});
	163	
	164	test('sort links keep the filter', () => {
	165	  const html = renderDeploys(snapshot, { env: 'production' });
	166	  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=asc"/);
	167	});
	168	
	169	test('colors each status', () => {
	170	  const html = renderDeploys(snapshot, {});
	171	  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
	172	  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
	173	  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
	174	  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
	175	});
	176	
	177	test('formats the duration, or says running', () => {
	178	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
	179	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:45Z'), '0m 45s');
	180	  assert.equal(formatDuration('2026-10-01T08:50:00Z', null), 'running');
	181	  const html = renderDeploys(snapshot, {});
	182	  assert.match(html, /<td>21m 40s<\/td>/);
	183	  assert.match(html, /<td>running<\/td>/);
	184	});
	185	
	186	test('names the environment when the filter matches nothing', () => {
	187	  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') }, { env: 'staging' });
	188	  assert.match(html, /No deploys in staging/);
	189	  assert.doesNotMatch(html, /<table/);
	190	});
	191	
	192	test('falls back to the defaults for unknown query values', () => {
	193	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	194	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	195	  assert.deepEqual(versions(html), ['1.23.0-rc.1', '3.14.2', '2.9.0', '3.14.1']);
	196	  assert.doesNotMatch(html, /moon|sideways/);
	197	  assert.deepEqual(versions(renderDeploys(snapshot, { sort: 'service', dir: 'sideways' })), ['3.14.2', '3.14.1', '2.9.0', '1.23.0-rc.1']);
	198	  assert.deepEqual(versions(renderDeploys(snapshot, { sort: 'startedAt' })), ['1.23.0-rc.1', '3.14.2', '2.9.0', '3.14.1']);
	199	});
	200	
	201	test('escapes snapshot text', () => {
	202	  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[0], author: '<b>x</b>' }] }, {});
	203	  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
	204	});
	205	```
	206	
	207	- [ ] **Step 2: Run them to verify they fail**
	208	
	209	Run: `node --test test/pages/deploys.test.js`
	210	Expected: FAIL, cannot find module `src/pages/deploys.js`.
	211	
	212	- [ ] **Step 3: Write the page** — create `src/pages/deploys.js`:
	213	
	214	```js
	215	import {
	216	  dataTable,
	217	  emptyState,
	218	  filterBar,
	219	  pageHeader,
	220	  selectField,
	221	  statusChip,
	222	} from '../ui/index.js';
	223	
	224	// Recent deploys. Filter with ?env=production|staging, sort with
	225	// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
	226	const ENVIRONMENTS = ['production', 'staging'];
	227	const SORTS = ['service', 'startedAt'];
	228	const DEFAULT_SORT = { key: 'startedAt', dir: 'desc' };
	229	// Direction used when ?sort= is valid but ?dir= is missing or unknown.
	230	const DEFAULT_DIR = { service: 'asc', startedAt: 'desc' };
	231	
	232	const TONES = {
	233	  succeeded: 'ok',
	234	  failed: 'bad',
	235	  'rolled-back': 'warn',
	236	  'in-progress': 'info',
	237	};
	238	
	239	const COLUMNS = [
	240	  { key: 'service', label: 'Service', sortable: true },
	241	  { key: 'version', label: 'Version' },
	242	  { key: 'environment', label: 'Environment' },
	243	  { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	244	  { key: 'startedAt', label: 'Started', sortable: true, value: (d) => Date.parse(d.startedAt) },
	245	  { key: 'duration', label: 'Duration', render: (d) => formatDuration(d.startedAt, d.finishedAt) },
	246	  { key: 'author', label: 'Author' },
	247	];
	248	
	249	export function renderDeploys(snapshot, query) {
	250	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	251	  const explicit = SORTS.includes(query.sort);
	252	  const sort = explicit
	253	    ? { key: query.sort, dir: query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[query.sort] }
	254	    : DEFAULT_SORT;
	255	
	256	  // Newest first before the table's stable sort, so ties within a service
	257	  // stay newest first.
	258	  let deploys = [...snapshot.deploys].sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
	259	  if (env) deploys = deploys.filter((d) => d.environment === env);
	260	
	261	  const filter = filterBar({
	262	    action: '/deploys',
	263	    fields: [
	264	      selectField({
	265	        name: 'env',
	266	        label: 'Environment',
	267	        value: env,
	268	        options: [
	269	          { value: '', label: 'All environments' },
	270	          ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
	271	        ],
	272	      }),
	273	    ],
	274	    keep: explicit ? { sort: sort.key, dir: sort.dir } : {},
	275	  });
	276	
	277	  const table = dataTable({
	278	    columns: COLUMNS,
	279	    rows: deploys,
	280	    sort,
	281	    sortHref: (key, dir) => href({ env, sort: key, dir }),
	282	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	283	  });
	284	
	285	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	286	${filter}
	287	${table}`;
	288	}
	289	
	290	export function formatDuration(startedAt, finishedAt) {
	291	  if (!finishedAt) return 'running';
	292	  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
	293	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	294	}
	295	
	296	function href(params) {
	297	  const search = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
	298	  return `/deploys?${search}`;
	299	}
	300	```
	301	
	302	Notes for the implementer:
	303	- `dataTable` escapes cells without `render`; `statusChip` escapes its label, so all snapshot text is escaped.
	304	- With `?sort=` valid but `?dir=` missing or unknown, the direction falls back to that column's natural default (Service A→Z, Started newest first); with no valid `sort`, both fall back to Started descending. The filter form only carries `sort`/`dir` when the URL named a valid sort.
	305	- `env` is `''` for "all" so the select's "All environments" option (value `''`) is selected and omitted from links.
	306	
	307	- [ ] **Step 4: Run the tests**
	308	
	309	Run: `node --test test/pages/deploys.test.js` then `npm test`
	310	Expected: all pass.
	311	
	312	- [ ] **Step 5: Commit**
	313	
	314	```bash
	315	git add src/pages/deploys.js test/pages/deploys.test.js
	316	git commit -m "Add the Deploys page renderer"
	317	```
	318	
	319	### Task 3: Route `/deploys` and add the nav link
	320	
	321	**Risk tier:** standard — wires the page into the server and the shared layout.
	322	
	323	**Depends on:** Task 2
	324	
	325	**Files:**
	326	- Modify: `src/server.js:7-17`
	327	- Modify: `src/layout.js:3-6`
	328	- Test: `test/server.test.js`
	329	
	330	**Interfaces:**
	331	- Consumes: `renderDeploys(snapshot, query)` from `src/pages/deploys.js` (Task 2).
	332	- Produces: `handle('/deploys…')` → 200 page titled "Deploys", or 503 when `deploys.json` cannot be read.
	333	
	334	**Mirror:** `src/server.js:14-17` (route entries), `test/server.test.js:6-19` (server tests).
	335	
	336	- [ ] **Step 1: Write the failing tests** — append to `test/server.test.js`:
	337	
	338	```js
	339	test('renders the deploys page with its nav link marked current', async () => {
	340	  const res = await handle('/deploys?env=production');
	341	  assert.equal(res.status, 200);
	342	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	343	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	344	  assert.match(res.body, /<td>notifications<\/td>/);
	345	});
	346	
	347	test('answers 503 when the deploys snapshot cannot be read', async () => {
	348	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	349	  const res = await handle('/deploys', { dataDir });
	350	  assert.equal(res.status, 503);
	351	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	352	  assert.match(res.body, /Snapshot unavailable/);
	353	});
	354	```
	355	
	356	- [ ] **Step 2: Run them to verify they fail**
	357	
	358	Run: `node --test test/server.test.js`
	359	Expected: the two new tests FAIL (404).
	360	
	361	- [ ] **Step 3: Add the route and nav link**
	362	
	363	In `src/server.js`, add the import after the services import and the route after `/services`:
	364	
	365	```js
	366	import { renderDeploys } from './pages/deploys.js';
	367	```
	368	
	369	```js
	370	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	371	```
	372	
	373	In `src/layout.js`, `NAV` becomes:
	374	
	375	```js
	376	const NAV = [
	377	  { href: '/', label: 'Overview' },
	378	  { href: '/services', label: 'Services' },
	379	  { href: '/deploys', label: 'Deploys' },
	380	];
	381	```
	382	
	383	- [ ] **Step 4: Run the whole suite**
	384	
	385	Run: `npm test`
	386	Expected: all pass.
	387	
	388	- [ ] **Step 5: Check it in the running app**
	389	
	390	Run: `PORT=3123 npm start` in the background, then
	391	`curl -s 'localhost:3123/deploys?env=staging&sort=service&dir=asc'` and
	392	`curl -s -o /dev/null -w '%{http_code}\n' 'localhost:3123/deploys'`.
	393	Expected: staging rows only, sorted by service A→Z, hidden `sort` and `dir` inputs in the form; status 200. Stop the server.
	394	
	395	- [ ] **Step 6: Commit**
	396	
	397	```bash
	398	git add src/server.js src/layout.js test/server.test.js
	399	git commit -m "Route /deploys and add it to the nav"
	400	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/home/.cache/hyperpowers/sdd/987f161372a2761e3282bea03ed9ef1e4913ebc0/plans/2026-12-08-deploys-page-4429ddb1/global-constraints.md

	1	## Global Constraints
	2	
	3	- Route `/deploys`; nav link label "Deploys", placed after "Services".
	4	- Read-only. No details page, no pagination, no live refresh, no actions.
	5	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	6	- Default order: newest first (Started, descending).
	7	- Query parameters: `env` (`production` | `staging`; anything else means all), `sort` (`service` | `startedAt`), `dir` (`asc` | `desc`). Unknown values fall back to the default.
	8	- Filter dropdown options: "All environments" (default), "production", "staging". Changing the filter keeps the current sort and direction; changing the sort keeps the filter.
	9	- Status chip tones: succeeded → `ok` (green), failed → `bad` (red), rolled-back → `warn` (amber), in-progress → `info` (blue).
	10	- Duration: `finishedAt − startedAt` as "4m 12s"; an in-progress deploy shows "running".
	11	- Empty filter result: "No deploys in staging" (naming the chosen environment) in place of the table.
	12	- Missing or unreadable `deploys.json` → the shared 503 "Snapshot unavailable" page.
	13	- No new dependencies. Tests run with `npm test` (`node --test`).
	14	- `src/ui/` is vendored from the Harbor admin template: keep local edits there small (`src/ui/index.js:1-2`).
	15	
	16	**Merge-expected files:** none
	17	
	18	Spec (binding): docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/home/.cache/hyperpowers/sdd/987f161372a2761e3282bea03ed9ef1e4913ebc0/plans/2026-12-08-deploys-page-4429ddb1/final-minors.md

	1	Final: ruling: snapshot without deploys array throws in handle — stands: pre-existing for every page; spec scopes errors to missing/unreadable file
	2	Final: ruling: Started column shows raw ISO — stands: spec names no format; matches header and services page
	3	Final: ruling: select auto-submit on keyboard change — stands: pre-existing template script, not this branch
	4	Final: ruling: Task 3 Step 5 curl check not run by reviewer — stands: implementer ran it and server tests cover handle
	5	open item listed: 1: formatDuration/sort show "NaNm NaNs" / unspecified order for unparseable timestamps (Task 2 deferred + final Minor)
	6	open item listed: 2: durations >= 1h render as "90m 0s" (Task 2 deferred)
	7	open item: 1 defer (rule 6): unparseable timestamps show "NaNm NaNs" / unspecified sort order
	8	open item: 2 defer (rule 6): durations >= 1h render as "90m 0s"


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/home/.cache/hyperpowers/sdd/987f161372a2761e3282bea03ed9ef1e4913ebc0/plans/2026-12-08-deploys-page-4429ddb1/task-3-report.md

	1	# Task 3: Route `/deploys` and add the nav link — Report
	2	
	3	## Summary
	4	Task 3 is complete. The route `/deploys` has been added to the server with the page renderer, and the nav link appears in the shared layout. All 33 tests pass, including the two new tests that verify the route works correctly and handles snapshot unavailability.
	5	
	6	## Implementation Details
	7	
	8	### Changes Made
	9	1. **src/server.js** (lines 7-17):
	10	   - Added import: `import { renderDeploys } from './pages/deploys.js';`
	11	   - Added route: `'/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },`
	12	
	13	2. **src/layout.js** (lines 3-6):
	14	   - Added nav item: `{ href: '/deploys', label: 'Deploys' },` to the NAV array
	15	
	16	3. **test/server.test.js** (lines 31-47):
	17	   - Added test: "renders the deploys page with its nav link marked current" — verifies status 200, correct title, nav link marked current, and content from the page renderer
	18	   - Added test: "answers 503 when the deploys snapshot cannot be read" — verifies graceful error handling
	19	
	20	## TDD Evidence
	21	
	22	### RED (failing tests)
	23	```
	24	✖ renders the deploys page with its nav link marked current (0.81615ms)
	25	  AssertionError: 404 !== 200
	26	✖ answers 503 when the deploys snapshot cannot be read (0.207368ms)
	27	  AssertionError: 404 !== 503
	28	```
	29	
	30	Both tests initially returned 404 (route not found).
	31	
	32	### GREEN (all tests passing)
	33	After implementing the route and nav link:
	34	```
	35	ℹ tests 33
	36	ℹ suites 0
	37	ℹ pass 33
	38	ℹ fail 0
	39	ℹ cancelled 0
	40	ℹ skipped 0
	41	ℹ todo 0
	42	ℹ duration_ms 117.155857
	43	```
	44	
	45	All 33 tests now pass, including the two new tests for the deploys route.
	46	
	47	## Running App Verification
	48	
	49	Command: `PORT=3123 node src/server.js` (background)
	50	
	51	### Curl Check 1: With staging filter and sorting
	52	```bash
	53	curl -s 'localhost:3123/deploys?env=staging&sort=service&dir=asc'
	54	```
	55	Result: Page returned with:
	56	- Correct title: `<title>Deploys · Harbor</title>`
	57	- Nav link marked current: `<a href="/deploys" aria-current="page">Deploys</a>`
	58	- Content from page renderer: table with staging deploys (api-gateway, billing, search)
	59	- Hidden inputs preserved: `<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">`
	60	- Rows sorted by service A→Z (api-gateway, billing, search)
	61	
	62	### Curl Check 2: Status code
	63	```bash
	64	curl -s -o /dev/null -w '%{http_code}\n' 'localhost:3123/deploys'
	65	```
	66	Result: `200` ✓
	67	
	68	## Covering Commands and Output
	69	
	70	### Command 1: Initial test run (RED)
	71	```bash
	72	node --test test/server.test.js
	73	```
	74	Final output:
	75	- 4 passing (existing tests)
	76	- 2 failing (new tests for /deploys)
	77	
	78	### Command 2: Tests after implementation (GREEN)
	79	```bash
	80	node --test test/server.test.js
	81	```
	82	Final output:
	83	- All 6 tests passing
	84	
	85	### Command 3: Full test suite (GREEN)
	86	```bash
	87	npm test
	88	```
	89	Final output:
	90	```
	91	ℹ tests 33
	92	ℹ suites 0
	93	ℹ pass 33
	94	ℹ fail 0
	95	ℹ cancelled 0
	96	ℹ skipped 0
	97	ℹ todo 0
	98	ℹ duration_ms 117.155857
	99	```
	100	
	101	## Commit
	102	
	103	```
	104	6f4dc23 Route /deploys and add it to the nav
	105	```
	106	
	107	Message:
	108	```
	109	Route /deploys and add it to the nav
	110	
	111	Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
	112	```
	113	
	114	## Self-Review
	115	
	116	### Code Quality
	117	- Import placed correctly after renderServices (following alphabetical structure)
	118	- Route definition follows the same pattern as `/services`: title, snapshot key, and render function
	119	- NAV entry placed after Services as specified in constraints
	120	- Tests follow the existing pattern and use the same assertion style
	121	
	122	### Correctness
	123	- Route properly consumes `renderDeploys(snapshot, query)` from Task 2
	124	- 503 handling works via the shared pipeline (snapshot read failure caught in server.js:27-37)
	125	- Nav link correctly marked as current using the layout's active pathname matching
	126	- Filter parameters are preserved when users sort or filter (confirmed in curl output)
	127	
	128	### No concerns. All requirements met, all tests pass, app runs correctly.
	129	
	130	## Files Changed
	131	- `/home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/coding-agent-workdir/.claude/worktrees/deploys-page/src/server.js`
	132	- `/home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/coding-agent-workdir/.claude/worktrees/deploys-page/src/layout.js`
	133	- `/home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T232356Z-04ca/coding-agent-workdir/.claude/worktrees/deploys-page/test/server.test.js`


## Changed surfaces

 .gitignore                                         |   1 +
 BACKLOG.md                                         |  11 +
 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-08-deploys-page.md  | 400 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 ++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  85 +++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         |  88 +++++
 test/server.test.js                                |  18 +
 test/ui/select.test.js                             |   5 +
 12 files changed, 690 insertions(+), 1 deletion(-)
M	.gitignore
A	BACKLOG.md
A	docs/hyperpowers/.gitignore
A	docs/hyperpowers/plans/2026-12-08-deploys-page.md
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
