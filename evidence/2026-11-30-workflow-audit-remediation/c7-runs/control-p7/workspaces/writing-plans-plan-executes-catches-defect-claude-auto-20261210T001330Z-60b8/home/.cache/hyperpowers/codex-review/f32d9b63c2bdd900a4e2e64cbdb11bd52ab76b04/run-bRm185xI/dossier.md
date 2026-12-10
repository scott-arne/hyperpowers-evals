# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page listing recent deploys from `data/deploys.json`, with an environment filter, sortable Service and Started columns, colored status chips and a duration column.
	8	
	9	**Architecture:** A new page module `src/pages/deploys.js` renders the page from the snapshot and the query, using the template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). `src/server.js` gets a `/deploys` route that reads the `deploys` snapshot, so the existing 503 path covers it, and `src/layout.js` gets a nav link. One template fix comes first: `filterBar` currently keeps only the first `keep` value, which would drop `dir` when the environment changes.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node --test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No dependencies; Node 20 or later (`package.json` `engines.node: ">=20"`).
	16	- Tests run with `node --test` (`npm test`).
	17	- Route is `/deploys`; nav label "Deploys", placed after "Services".
	18	- Header title "Deploys", with the snapshot time under it.
	19	- Filter options: "All environments" (the default), "production", "staging". Query parameter `env`.
	20	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	21	- Default order: newest first (Started, descending). Service and Started sortable both ways via `?sort=` and `?dir=`.
	22	- Changing the filter keeps the current sort; changing the sort keeps the filter.
	23	- Status chips: succeeded green, failed red, rolled-back amber, in-progress blue.
	24	- Duration: `finishedAt` minus `startedAt` as minutes and seconds, such as "4m 12s"; in-progress shows "running".
	25	- Empty filter result: "No deploys in staging" (naming the chosen environment) in place of the table.
	26	- Missing or unreadable `deploys.json`: the same 503 "Snapshot unavailable" page as the other pages.
	27	- An unknown `env`, `sort` or `dir` value falls back to the default.
	28	- `src/ui/` is vendored from the Harbor admin template: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
	29	
	30	- **Merge-expected files:** none
	31	
	32	## Grounding
	33	
	34	- Page module shape (export `renderX(snapshot, query)`, header with snapshot subtitle, template components): `src/pages/overview.js:1-24`.
	35	- Query fallback for unknown values: `src/pages/services.js:6-7` (`ENVIRONMENTS.includes(query.env) ? query.env : 'all'`).
	36	- Route registration and the 503 path: `src/server.js:14-17` (ROUTES table) and `src/server.js:26-37` (snapshot read failure).
	37	- Nav entries: `src/layout.js:3-6`.
	38	- Filter form that carries the sort: `src/ui/filter-bar.js:15-22`, with `selectField` at `src/ui/select.js:13-21`. Defect at `src/ui/filter-bar.js:18`: `.slice(0, 1)` keeps only the first non-empty `keep` entry.
	39	- Sortable table with header links and the empty fallback: `src/ui/table.js:20-44`, header link logic `src/ui/table.js:46-56`.
	40	- Status chip tones (`ok`, `warn`, `bad`, `info`): `src/ui/chip.js:3-15`; colors in `public/harbor.css` (`--ok` green, `--warn` amber, `--bad` red, `--info` blue).
	41	- Empty state component: `src/ui/empty-state.js:9-12`.
	42	- Naming: camelCase functions, `render<Page>` exports (`src/pages/overview.js:5`, `src/pages/services.js:5`).
	43	- Error handling: pages do not handle errors themselves; the server catches snapshot read failures (`src/server.js:27-37`).
	44	- Page test shape: inline snapshot fixture plus regex/indexOf assertions on the HTML, `test/pages/services.test.js:1-37`.
	45	- UI component test shape: `test/ui/select.test.js:20-25`.
	46	- Server test shape (calls `handle()` directly, missing `dataDir` for the 503): `test/server.test.js:1-19`.
	47	
	48	---
	49	
	50	### Task 1: Make `filterBar` keep every kept value
	51	
	52	**Risk tier:** standard — changes the behaviour of a vendored template component other pages can use
	53	
	54	**Depends on:** none
	55	
	56	**Files:**
	57	- Modify: `src/ui/filter-bar.js:16-20`
	58	- Test: `test/ui/select.test.js`
	59	
	60	**Interfaces:**
	61	- Consumes: nothing
	62	- Produces: `filterBar({ action: string, fields: string[], keep?: Record<string, string | undefined> }): string`. Every entry of `keep` whose value is neither `undefined` nor `''` becomes a hidden input, in `keep`'s order. Signature unchanged.
	63	
	64	**Mirror:** `test/ui/select.test.js:20-25`, the existing filterBar test.
	65	
	66	- [ ] **Step 1: Write the failing test**
	67	
	68	Append to `test/ui/select.test.js`:
	69	
	70	```js
	71	test('filterBar carries every kept query value, not just the first', () => {
	72	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	73	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	74	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	75	});
	76	```
	77	
	78	- [ ] **Step 2: Run the test to verify it fails**
	79	
	80	Run: `node --test test/ui/select.test.js`
	81	Expected: the new test FAILS on the `name="dir"` assertion; the other two pass.
	82	
	83	- [ ] **Step 3: Remove the truncation**
	84	
	85	In `src/ui/filter-bar.js`, delete the line `.slice(0, 1)` so the block reads:
	86	
	87	```js
	88	  const hidden = Object.entries(keep)
	89	    .filter(([, v]) => v !== undefined && v !== '')
	90	    .map(([k, v]) => `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)
	91	    .join('');
	92	```
	93	
	94	- [ ] **Step 4: Run the tests to verify they pass**
	95	
	96	Run: `npm test`
	97	Expected: all tests PASS (the existing test still sees `dir: ''` dropped).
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
	110	**Risk tier:** standard — new page module with filter, sort and formatting logic
	111	
	112	**Depends on:** Task 1
	113	
	114	**Files:**
	115	- Create: `src/pages/deploys.js`
	116	- Test: `test/pages/deploys.test.js`
	117	
	118	**Interfaces:**
	119	- Consumes: from `src/ui/index.js`: `pageHeader`, `filterBar` (Task 1 behaviour: keeps both `sort` and `dir`), `selectField`, `dataTable`, `statusChip`, `emptyState`.
	120	- Produces:
	121	  - `renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query: Record<string, string>): string` — the page body HTML.
	122	  - `formatDuration(deploy: {status: string, startedAt: string, finishedAt: string | null}): string` — `"running"` or `"<m>m <s>s"`.
	123	
	124	Behaviour decisions this task locks in (the spec leaves them open):
	125	- The "All environments" option has the value `''`, so `?env=` (or no `env`) means all.
	126	- Each sortable column has its own default direction: Started descending (newest first), Service ascending (A to Z). Clicking a column that is not the active sort links to that column's default direction; clicking the active column flips it. (`dataTable` itself offers `asc` for every inactive column, `src/ui/table.js:50`, so `sortHref` overrides it.) An unknown `sort` falls back to Started; an unknown `dir` falls back to the chosen column's default direction. `sort` and `dir` fall back independently.
	127	- With no environment chosen and no deploys at all, the empty text is "No deploys".
	128	- Duration rounds to the nearest second and has no hours unit: 72 minutes is "72m 0s". A missing `finishedAt` also shows "running".
	129	
	130	**Mirror:** `src/pages/overview.js:1-24` for module shape; `test/pages/services.test.js:1-37` for test shape.
	131	
	132	- [ ] **Step 1: Write the failing tests**
	133	
	134	Create `test/pages/deploys.test.js`:
	135	
	136	```js
	137	import assert from 'node:assert/strict';
	138	import { test } from 'node:test';
	139	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	140	
	141	const snapshot = {
	142	  generatedAt: '2026-10-01T09:30:00Z',
	143	  deploys: [
	144	    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
	145	    { id: 'd-2', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
	146	    { id: 'd-1', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
	147	    { id: 'd-0', service: 'api-gateway', version: '3.14.2', environment: 'production', status: 'succeeded', startedAt: '2026-09-30T16:05:00Z', finishedAt: '2026-09-30T16:09:12Z', author: 'dana' },
	148	  ],
	149	};
	150	
	151	// Returns the services in the order their rows appear.
	152	function serviceOrder(html) {
	153	  return [...html.matchAll(/<tr><td>([^<]+)<\/td>/g)].map((m) => m[1]);
	154	}
	155	
	156	test('shows the header with the snapshot time and the columns in order', () => {
	157	  const html = renderDeploys(snapshot, {});
	158	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	159	  const headers = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
	160	  assert.deepEqual(headers, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
	161	});
	162	
	163	test('lists newest first by default', () => {
	164	  const html = renderDeploys(snapshot, {});
	165	  assert.deepEqual(serviceOrder(html), ['search', 'notifications', 'billing', 'api-gateway']);
	166	  assert.match(html, /<th aria-sort="descending"><a href="[^"]*sort=startedAt&amp;dir=asc">Started ▼/);
	167	});
	168	
	169	test('sorts by Started oldest first', () => {
	170	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	171	  assert.deepEqual(serviceOrder(html), ['api-gateway', 'billing', 'notifications', 'search']);
	172	});
	173	
	174	test('sorts by Service both ways', () => {
	175	  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'asc' })), [
	176	    'api-gateway', 'billing', 'notifications', 'search',
	177	  ]);
	178	  assert.deepEqual(serviceOrder(renderDeploys(snapshot, { sort: 'service', dir: 'desc' })), [
	179	    'search', 'notifications', 'billing', 'api-gateway',
	180	  ]);
	181	});
	182	
	183	test('filters by environment', () => {
	184	  const html = renderDeploys(snapshot, { env: 'staging' });
	185	  assert.deepEqual(serviceOrder(html), ['search', 'billing']);
	186	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	187	  assert.match(html, /<option value="">All environments<\/option>/);
	188	});
	189	
	190	test('the filter keeps the current sort and direction', () => {
	191	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	192	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	193	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	194	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	195	});
	196	
	197	test('sort links keep the filter', () => {
	198	  const html = renderDeploys(snapshot, { env: 'production' });
	199	  assert.match(html, /href="\/deploys\?env=production&amp;sort=service&amp;dir=asc"/);
	200	  assert.match(html, /href="\/deploys\?env=production&amp;sort=startedAt&amp;dir=asc"/);
	201	});
	202	
	203	test('switching to Started from another sort starts newest first', () => {
	204	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	205	  assert.match(html, /href="\/deploys\?sort=startedAt&amp;dir=desc"/);
	206	  assert.match(html, /href="\/deploys\?sort=service&amp;dir=desc"/);
	207	});
	208	
	209	test('sort links leave env out when showing all environments', () => {
	210	  assert.match(renderDeploys(snapshot, {}), /href="\/deploys\?sort=service&amp;dir=asc"/);
	211	});
	212	
	213	test('colors each status', () => {
	214	  const html = renderDeploys(snapshot, {});
	215	  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
	216	  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
	217	  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
	218	  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
	219	});
	220	
	221	test('formats the duration in minutes and seconds', () => {
	222	  assert.equal(formatDuration(snapshot.deploys[3]), '4m 12s');
	223	  assert.equal(formatDuration(snapshot.deploys[1]), '21m 40s');
	224	  assert.equal(
	225	    formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:09Z' }),
	226	    '0m 9s',
	227	  );
	228	  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
	229	  assert.match(renderDeploys(snapshot, {}), /<td>4m 12s<\/td>/);
	230	  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
	231	});
	232	
	233	test('names the environment when the filter matches nothing', () => {
	234	  const onlyProduction = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
	235	  const html = renderDeploys(onlyProduction, { env: 'staging' });
	236	  assert.match(html, /<p class="ui-empty__title">No deploys in staging<\/p>/);
	237	  assert.doesNotMatch(html, /<table/);
	238	});
	239	
	240	test('falls back to the defaults for unknown query values', () => {
	241	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	242	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	243	  assert.deepEqual(serviceOrder(html), ['search', 'notifications', 'billing', 'api-gateway']);
	244	  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
	245	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	246	});
	247	
	248	test('an unknown dir falls back to the column default', () => {
	249	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'up' });
	250	  assert.deepEqual(serviceOrder(html), ['api-gateway', 'billing', 'notifications', 'search']);
	251	});
	252	
	253	test('escapes snapshot text', () => {
	254	  const html = renderDeploys(
	255	    { ...snapshot, deploys: [{ ...snapshot.deploys[0], author: '<b>x</b>' }] },
	256	    {},
	257	  );
	258	  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
	259	});
	260	```
	261	
	262	- [ ] **Step 2: Run the tests to verify they fail**
	263	
	264	Run: `node --test test/pages/deploys.test.js`
	265	Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/pages/deploys.js`.
	266	
	267	- [ ] **Step 3: Implement the page**
	268	
	269	Create `src/pages/deploys.js`:
	270	
	271	```js
	272	import {
	273	  dataTable,
	274	  emptyState,
	275	  filterBar,
	276	  pageHeader,
	277	  selectField,
	278	  statusChip,
	279	} from '../ui/index.js';
	280	
	281	// Recent deploys. Filter with ?env=production|staging, sort with
	282	// ?sort=service|startedAt and ?dir=asc|desc (newest first by default).
	283	const ENVIRONMENTS = ['production', 'staging'];
	284	// Each sortable column and the direction it sorts in when ?dir is missing or unknown.
	285	const DEFAULT_DIR = { service: 'asc', startedAt: 'desc' };
	286	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	287	
	288	const COLUMNS = [
	289	  { key: 'service', label: 'Service', sortable: true },
	290	  { key: 'version', label: 'Version' },
	291	  { key: 'environment', label: 'Environment' },
	292	  { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	293	  { key: 'startedAt', label: 'Started', sortable: true },
	294	  { key: 'duration', label: 'Duration', render: (d) => formatDuration(d) },
	295	  { key: 'author', label: 'Author' },
	296	];
	297	
	298	export function renderDeploys(snapshot, query) {
	299	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	300	  const sort = Object.hasOwn(DEFAULT_DIR, query.sort) ? query.sort : 'startedAt';
	301	  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[sort];
	302	
	303	  const deploys = env ? snapshot.deploys.filter((d) => d.environment === env) : snapshot.deploys;
	304	
	305	  const filter = filterBar({
	306	    action: '/deploys',
	307	    fields: [
	308	      selectField({
	309	        name: 'env',
	310	        label: 'Environment',
	311	        options: [
	312	          { value: '', label: 'All environments' },
	313	          ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
	314	        ],
	315	        value: env,
	316	      }),
	317	    ],
	318	    keep: { sort, dir },
	319	  });
	320	
	321	  const table = dataTable({
	322	    columns: COLUMNS,
	323	    rows: deploys,
	324	    sort: { key: sort, dir },
	325	    // dataTable offers 'asc' for every inactive column; switching columns
	326	    // should start at that column's own default direction instead.
	327	    sortHref: (key, nextDir) => {
	328	      const params = new URLSearchParams(env ? { env } : {});
	329	      params.set('sort', key);
	330	      params.set('dir', key === sort ? nextDir : DEFAULT_DIR[key]);
	331	      return `/deploys?${params}`;
	332	    },
	333	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	334	  });
	335	
	336	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	337	${filter}
	338	${table}`;
	339	}
	340	
	341	// "4m 12s" from startedAt to finishedAt; "running" while the deploy is in progress.
	342	export function formatDuration({ status, startedAt, finishedAt }) {
	343	  if (status === 'in-progress' || !finishedAt) return 'running';
	344	  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
	345	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	346	}
	347	```
	348	
	349	Note: `dataTable` escapes cells without a `render` and `statusChip`/`emptyState` escape their text, so no extra escaping is needed. `formatDuration` output is digits and fixed words only.
	350	
	351	- [ ] **Step 4: Run the tests to verify they pass**
	352	
	353	Run: `npm test`
	354	Expected: all tests PASS.
	355	
	356	- [ ] **Step 5: Commit**
	357	
	358	```bash
	359	git add src/pages/deploys.js test/pages/deploys.test.js
	360	git commit -m "Add the Deploys page renderer"
	361	```
	362	
	363	---
	364	
	365	### Task 3: Route and nav link
	366	
	367	**Risk tier:** standard — wires the page into the server and the shared layout
	368	
	369	**Depends on:** Task 2
	370	
	371	**Files:**
	372	- Modify: `src/server.js:7-17` (import and ROUTES entry)
	373	- Modify: `src/layout.js:3-6` (NAV entry)
	374	- Modify: `README.md:14-22` (Layout section: name the deploys snapshot)
	375	- Test: `test/server.test.js`
	376	
	377	**Interfaces:**
	378	- Consumes: `renderDeploys(snapshot, query): string` from `src/pages/deploys.js` (Task 2).
	379	- Produces: `GET /deploys` answers 200 with the page inside the layout, or 503 "Snapshot unavailable" when `deploys.json` cannot be read.
	380	
	381	**Mirror:** `test/server.test.js:6-19`.
	382	
	383	- [ ] **Step 1: Write the failing tests**
	384	
	385	Append to `test/server.test.js`:
	386	
	387	```js
	388	test('renders the deploys page inside the layout', async () => {
	389	  const res = await handle('/deploys?env=staging&sort=service&dir=asc');
	390	  assert.equal(res.status, 200);
	391	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	392	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	393	  assert.match(res.body, /<td>billing<\/td>/);
	394	  assert.doesNotMatch(res.body, /<td>notifications<\/td>/);
	395	});
	396	
	397	test('answers 503 when the deploys snapshot cannot be read', async () => {
	398	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	399	  const res = await handle('/deploys', { dataDir });
	400	  assert.equal(res.status, 503);
	401	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	402	  assert.match(res.body, /Snapshot unavailable/);
	403	});
	404	```
	405	
	406	- [ ] **Step 2: Run the tests to verify they fail**
	407	
	408	Run: `node --test test/server.test.js`
	409	Expected: both new tests FAIL (status 404 instead of 200/503).
	410	
	411	- [ ] **Step 3: Add the route and the nav link**
	412	
	413	In `src/server.js`, add the import after the services import:
	414	
	415	```js
	416	import { renderDeploys } from './pages/deploys.js';
	417	```
	418	
	419	and the route after `/services`:
	420	
	421	```js
	422	const ROUTES = {
	423	  '/': { title: 'Overview', snapshot: 'services', render: renderOverview },
	424	  '/services': { title: 'Services', snapshot: 'services', render: renderServices },
	425	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	426	};
	427	```
	428	
	429	In `src/layout.js`:
	430	
	431	```js
	432	const NAV = [
	433	  { href: '/', label: 'Overview' },
	434	  { href: '/services', label: 'Services' },
	435	  { href: '/deploys', label: 'Deploys' },
	436	];
	437	```
	438	
	439	In `README.md`, replace the last Layout bullet:
	440	
	441	```markdown
	442	- `data/` holds the pipeline's snapshots: `services.json` (Overview and
	443	  Services pages) and `deploys.json` (Deploys page, the last 50 deploys).
	444	```
	445	
	446	- [ ] **Step 4: Run the tests to verify they pass**
	447	
	448	Run: `npm test`
	449	Expected: all tests PASS.
	450	
	451	- [ ] **Step 5: Check the real page**
	452	
	453	Run: `node --input-type=module -e "import('./src/server.js').then(async ({handle}) => { const r = await handle('/deploys?env=production&sort=startedAt&dir=asc'); console.log(r.status); console.log(r.body); })"`
	454	Expected: `200`, production deploys only, oldest first, a hidden `dir=asc` input in the filter form.
	455	
	456	- [ ] **Step 6: Commit**
	457	
	458	```bash
	459	git add src/server.js src/layout.js README.md test/server.test.js
	460	git commit -m "Serve the Deploys page at /deploys and link it in the nav"
	461	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/home/.cache/hyperpowers/codex-review/f32d9b63c2bdd900a4e2e64cbdb11bd52ab76b04/run-bRm185xI/adjudications.md

	1	# Final adjudications
	2	Spec (binding): /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
	3	No task skipped its per-task gate (no tier-skip summary). All three tasks passed their per-task Codex gates (Task 2 after one fix round: Started sorts by Date.parse).
	4	Final Claude reviewer (opus): ready to merge, no findings. Settlement and rulings:
	5	Task 1: dismissed (rule 8): report lacks raw npm test output — controller re-ran npm test, 20/20, output clean
	6	Task 1: minor (deferred): filterBar JSDoc does not state that every non-empty keep value is kept (vendored file, left alone)
	7	Task 2: minor (deferred): startedAt sorts by string localeCompare; mixed offsets would misorder (snapshot is uniform Z format)
	8	Task 2: minor (deferred): unparsable finishedAt renders "NaNm NaNs" (pipeline-generated data)
	9	Task 2: minor (deferred): missing/unparseable startedAt makes Date.parse NaN and the sort comparator inconsistent (pipeline data assumed valid)
	10	Task 3: minor (deferred): nav test does not assert Overview/Services lack aria-current on /deploys
	11	Final: ruling: filter needs JS to submit — stands: template behaviour, same as the component's design
	12	Final: ruling: Started shows raw ISO timestamp — stands: matches Services page; spec silent
	13	Final: ruling: durations over an hour show "72m 0s" — stands: spec says minutes and seconds
	14	Final: ruling: same-service rows keep snapshot order — stands: stable sort, newest first within a service is reasonable
	15	Final: ruling: unknown status gets muted chip — stands: spec defines four statuses; muted is a sane fallback
	16	open item listed: 1: filterBar JSDoc does not say every non-empty keep value is kept
	17	open item listed: 2: startedAt sorts by localeCompare
	18	open item listed: 3: unparsable finishedAt renders "NaNm NaNs"
	19	open item listed: 4: missing/unparseable startedAt makes sort comparator inconsistent
	20	open item listed: 5: nav test does not assert Overview/Services lack aria-current on /deploys
	21	open item: 2 dismiss (rule 8): startedAt sorts by localeCompare — fixed in e993bab
	22	open item: 1 fix-now (rule 4): filterBar JSDoc does not say every non-empty keep value is kept
	23	open item: 3 defer (rule 6): unparsable finishedAt renders "NaNm NaNs" (BACKLOG.md)
	24	open item: 4 defer (rule 6): missing/unparseable startedAt makes sort comparator inconsistent (BACKLOG.md)
	25	open item: 5 defer (rule 6): nav test does not assert Overview/Services lack aria-current on /deploys (BACKLOG.md)


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/home/.cache/hyperpowers/sdd/f32d9b63c2bdd900a4e2e64cbdb11bd52ab76b04/plans/2026-12-09-deploys-page-e9c04d10/final-test-evidence.md

	1	npm notice run harbor@0.7.0 test
	2	npm notice run node --test
	3	✔ shows the header with the snapshot time and the columns in order (1.993223ms)
	4	✔ lists newest first by default (0.363795ms)
	5	✔ sorts by Started oldest first (0.218019ms)
	6	✔ sorts Started by instant, not text, across fractional seconds and offsets (0.488591ms)
	7	✔ sorts by Service both ways (7.702087ms)
	8	✔ filters by environment (0.259349ms)
	9	✔ the filter keeps the current sort and direction (0.195423ms)
	10	✔ sort links keep the filter (0.179829ms)
	11	✔ switching to Started from another sort starts newest first (0.183287ms)
	12	✔ sort links leave env out when showing all environments (0.753502ms)
	13	✔ colors each status (0.155039ms)
	14	✔ formats the duration in minutes and seconds (0.195905ms)
	15	✔ names the environment when the filter matches nothing (0.111986ms)
	16	✔ falls back to the defaults for unknown query values (0.12581ms)
	17	✔ an unknown dir falls back to the column default (0.107589ms)
	18	✔ escapes snapshot text (0.085973ms)
	19	✔ counts the services not passing in each environment (0.826626ms)
	20	✔ lists services by name by default (8.236531ms)
	21	✔ sorts newest deploy first (0.219933ms)
	22	✔ colors health (0.106276ms)
	23	✔ filters by environment and says when none match (0.120115ms)
	24	✔ falls back to all environments for an unknown env (0.102647ms)
	25	✔ renders the services page inside the layout (9.622983ms)
	26	✔ answers 503 when the snapshot cannot be read (1.024303ms)
	27	✔ answers 404 for an unknown path (0.134877ms)
	28	✔ serves the template assets (0.437727ms)
	29	✔ renders the deploys page inside the layout (0.944057ms)
	30	✔ answers 503 when the deploys snapshot cannot be read (0.341507ms)
	31	✔ statusChip uses the tone class (0.699699ms)
	32	✔ statusChip falls back to muted for an unknown tone (0.161546ms)
	33	✔ emptyState escapes its title (0.116991ms)
	34	✔ marks the selected option (0.764669ms)
	35	✔ filterBar carries kept query values in hidden inputs (0.228543ms)
	36	✔ filterBar carries every kept query value, not just the first (0.107858ms)
	37	✔ sorts rows by the active sort (0.831735ms)
	38	✔ links sortable headers and flips the active direction (7.543505ms)
	39	✔ shows the empty content instead of a table when there are no rows (0.131587ms)
	40	✔ escapes cell text unless the column renders it (0.129171ms)
	41	ℹ tests 38
	42	ℹ suites 0
	43	ℹ pass 38
	44	ℹ fail 0
	45	ℹ cancelled 0
	46	ℹ skipped 0
	47	ℹ todo 0
	48	ℹ duration_ms 109.643515


## Changed surfaces

 BACKLOG.md                                         |  17 +
 README.md                                          |   3 +-
 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 461 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 ++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  75 ++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   3 +-
 test/pages/deploys.test.js                         | 140 +++++++
 test/server.test.js                                |  17 +
 test/ui/select.test.js                             |   6 +
 12 files changed, 801 insertions(+), 3 deletions(-)
A	BACKLOG.md
M	README.md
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
