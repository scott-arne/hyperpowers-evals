# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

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
	126	- Each sortable column has its own default direction: Started descending (newest first), Service ascending (A to Z). An unknown `sort` falls back to Started; an unknown `dir` falls back to the chosen column's default direction. `sort` and `dir` fall back independently.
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
	203	test('sort links leave env out when showing all environments', () => {
	204	  assert.match(renderDeploys(snapshot, {}), /href="\/deploys\?sort=service&amp;dir=asc"/);
	205	});
	206	
	207	test('colors each status', () => {
	208	  const html = renderDeploys(snapshot, {});
	209	  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
	210	  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
	211	  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
	212	  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
	213	});
	214	
	215	test('formats the duration in minutes and seconds', () => {
	216	  assert.equal(formatDuration(snapshot.deploys[3]), '4m 12s');
	217	  assert.equal(formatDuration(snapshot.deploys[1]), '21m 40s');
	218	  assert.equal(
	219	    formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:09Z' }),
	220	    '0m 9s',
	221	  );
	222	  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
	223	  assert.match(renderDeploys(snapshot, {}), /<td>4m 12s<\/td>/);
	224	  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
	225	});
	226	
	227	test('names the environment when the filter matches nothing', () => {
	228	  const onlyProduction = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
	229	  const html = renderDeploys(onlyProduction, { env: 'staging' });
	230	  assert.match(html, /<p class="ui-empty__title">No deploys in staging<\/p>/);
	231	  assert.doesNotMatch(html, /<table/);
	232	});
	233	
	234	test('falls back to the defaults for unknown query values', () => {
	235	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	236	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	237	  assert.deepEqual(serviceOrder(html), ['search', 'notifications', 'billing', 'api-gateway']);
	238	  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
	239	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	240	});
	241	
	242	test('an unknown dir falls back to the column default', () => {
	243	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'up' });
	244	  assert.deepEqual(serviceOrder(html), ['api-gateway', 'billing', 'notifications', 'search']);
	245	});
	246	
	247	test('escapes snapshot text', () => {
	248	  const html = renderDeploys(
	249	    { ...snapshot, deploys: [{ ...snapshot.deploys[0], author: '<b>x</b>' }] },
	250	    {},
	251	  );
	252	  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
	253	});
	254	```
	255	
	256	- [ ] **Step 2: Run the tests to verify they fail**
	257	
	258	Run: `node --test test/pages/deploys.test.js`
	259	Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/pages/deploys.js`.
	260	
	261	- [ ] **Step 3: Implement the page**
	262	
	263	Create `src/pages/deploys.js`:
	264	
	265	```js
	266	import {
	267	  dataTable,
	268	  emptyState,
	269	  filterBar,
	270	  pageHeader,
	271	  selectField,
	272	  statusChip,
	273	} from '../ui/index.js';
	274	
	275	// Recent deploys. Filter with ?env=production|staging, sort with
	276	// ?sort=service|startedAt and ?dir=asc|desc (newest first by default).
	277	const ENVIRONMENTS = ['production', 'staging'];
	278	// Each sortable column and the direction it sorts in when ?dir is missing or unknown.
	279	const DEFAULT_DIR = { service: 'asc', startedAt: 'desc' };
	280	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	281	
	282	const COLUMNS = [
	283	  { key: 'service', label: 'Service', sortable: true },
	284	  { key: 'version', label: 'Version' },
	285	  { key: 'environment', label: 'Environment' },
	286	  { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	287	  { key: 'startedAt', label: 'Started', sortable: true },
	288	  { key: 'duration', label: 'Duration', render: (d) => formatDuration(d) },
	289	  { key: 'author', label: 'Author' },
	290	];
	291	
	292	export function renderDeploys(snapshot, query) {
	293	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	294	  const sort = Object.hasOwn(DEFAULT_DIR, query.sort) ? query.sort : 'startedAt';
	295	  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[sort];
	296	
	297	  const deploys = env ? snapshot.deploys.filter((d) => d.environment === env) : snapshot.deploys;
	298	
	299	  const filter = filterBar({
	300	    action: '/deploys',
	301	    fields: [
	302	      selectField({
	303	        name: 'env',
	304	        label: 'Environment',
	305	        options: [
	306	          { value: '', label: 'All environments' },
	307	          ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
	308	        ],
	309	        value: env,
	310	      }),
	311	    ],
	312	    keep: { sort, dir },
	313	  });
	314	
	315	  const table = dataTable({
	316	    columns: COLUMNS,
	317	    rows: deploys,
	318	    sort: { key: sort, dir },
	319	    sortHref: (key, nextDir) => {
	320	      const params = new URLSearchParams(env ? { env } : {});
	321	      params.set('sort', key);
	322	      params.set('dir', nextDir);
	323	      return `/deploys?${params}`;
	324	    },
	325	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	326	  });
	327	
	328	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	329	${filter}
	330	${table}`;
	331	}
	332	
	333	// "4m 12s" from startedAt to finishedAt; "running" while the deploy is in progress.
	334	export function formatDuration({ status, startedAt, finishedAt }) {
	335	  if (status === 'in-progress' || !finishedAt) return 'running';
	336	  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
	337	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	338	}
	339	```
	340	
	341	Note: `dataTable` escapes cells without a `render` and `statusChip`/`emptyState` escape their text, so no extra escaping is needed. `formatDuration` output is digits and fixed words only.
	342	
	343	- [ ] **Step 4: Run the tests to verify they pass**
	344	
	345	Run: `npm test`
	346	Expected: all tests PASS.
	347	
	348	- [ ] **Step 5: Commit**
	349	
	350	```bash
	351	git add src/pages/deploys.js test/pages/deploys.test.js
	352	git commit -m "Add the Deploys page renderer"
	353	```
	354	
	355	---
	356	
	357	### Task 3: Route and nav link
	358	
	359	**Risk tier:** standard — wires the page into the server and the shared layout
	360	
	361	**Depends on:** Task 2
	362	
	363	**Files:**
	364	- Modify: `src/server.js:7-17` (import and ROUTES entry)
	365	- Modify: `src/layout.js:3-6` (NAV entry)
	366	- Modify: `README.md:14-22` (Layout section: name the deploys snapshot)
	367	- Test: `test/server.test.js`
	368	
	369	**Interfaces:**
	370	- Consumes: `renderDeploys(snapshot, query): string` from `src/pages/deploys.js` (Task 2).
	371	- Produces: `GET /deploys` answers 200 with the page inside the layout, or 503 "Snapshot unavailable" when `deploys.json` cannot be read.
	372	
	373	**Mirror:** `test/server.test.js:6-19`.
	374	
	375	- [ ] **Step 1: Write the failing tests**
	376	
	377	Append to `test/server.test.js`:
	378	
	379	```js
	380	test('renders the deploys page inside the layout', async () => {
	381	  const res = await handle('/deploys?env=staging&sort=service&dir=asc');
	382	  assert.equal(res.status, 200);
	383	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	384	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	385	  assert.match(res.body, /<td>billing<\/td>/);
	386	  assert.doesNotMatch(res.body, /<td>notifications<\/td>/);
	387	});
	388	
	389	test('answers 503 when the deploys snapshot cannot be read', async () => {
	390	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	391	  const res = await handle('/deploys', { dataDir });
	392	  assert.equal(res.status, 503);
	393	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	394	  assert.match(res.body, /Snapshot unavailable/);
	395	});
	396	```
	397	
	398	- [ ] **Step 2: Run the tests to verify they fail**
	399	
	400	Run: `node --test test/server.test.js`
	401	Expected: both new tests FAIL (status 404 instead of 200/503).
	402	
	403	- [ ] **Step 3: Add the route and the nav link**
	404	
	405	In `src/server.js`, add the import after the services import:
	406	
	407	```js
	408	import { renderDeploys } from './pages/deploys.js';
	409	```
	410	
	411	and the route after `/services`:
	412	
	413	```js
	414	const ROUTES = {
	415	  '/': { title: 'Overview', snapshot: 'services', render: renderOverview },
	416	  '/services': { title: 'Services', snapshot: 'services', render: renderServices },
	417	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	418	};
	419	```
	420	
	421	In `src/layout.js`:
	422	
	423	```js
	424	const NAV = [
	425	  { href: '/', label: 'Overview' },
	426	  { href: '/services', label: 'Services' },
	427	  { href: '/deploys', label: 'Deploys' },
	428	];
	429	```
	430	
	431	In `README.md`, replace the last Layout bullet:
	432	
	433	```markdown
	434	- `data/` holds the pipeline's snapshots: `services.json` (Overview and
	435	  Services pages) and `deploys.json` (Deploys page, the last 50 deploys).
	436	```
	437	
	438	- [ ] **Step 4: Run the tests to verify they pass**
	439	
	440	Run: `npm test`
	441	Expected: all tests PASS.
	442	
	443	- [ ] **Step 5: Check the real page**
	444	
	445	Run: `node --input-type=module -e "import('./src/server.js').then(async ({handle}) => { const r = await handle('/deploys?env=production&sort=startedAt&dir=asc'); console.log(r.status); console.log(r.body); })"`
	446	Expected: `200`, production deploys only, oldest first, a hidden `dir=asc` input in the filter form.
	447	
	448	- [ ] **Step 6: Commit**
	449	
	450	```bash
	451	git add src/server.js src/layout.js README.md test/server.test.js
	452	git commit -m "Serve the Deploys page at /deploys and link it in the nav"
	453	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-60b8/home/.cache/hyperpowers/codex-review/f32d9b63c2bdd900a4e2e64cbdb11bd52ab76b04/run-bYfIs7vw/adjudications.md

	1	# Adjudications for the plan review
	2	
	3	No spec gate ledger exists: the spec was written and approved by the user before this session (Status: Approved).
	4	
	5	## Risk Tier Rubric (verbatim from writing-plans; check each task's declared tier against it)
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
	17	## Controller evidence
	18	
	19	The plan's code blocks were applied to a scratch copy of HEAD and `node --test` ran 36 tests, 36 passing.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
