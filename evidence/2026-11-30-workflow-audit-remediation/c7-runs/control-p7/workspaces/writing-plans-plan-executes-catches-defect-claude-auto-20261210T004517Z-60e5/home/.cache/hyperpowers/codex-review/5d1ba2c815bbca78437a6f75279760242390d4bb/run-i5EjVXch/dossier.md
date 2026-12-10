# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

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
	211	  assert.equal(formatDuration(snapshot.deploys[1]), '21m 40s');
	212	  assert.equal(formatDuration(snapshot.deploys[2]), '2m 30s');
	213	  assert.equal(
	214	    formatDuration({ status: 'succeeded', startedAt: '2026-10-01T00:00:00Z', finishedAt: '2026-10-01T00:00:45Z' }),
	215	    '0m 45s',
	216	  );
	217	  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
	218	  assert.match(renderDeploys(snapshot, {}), /<td>4m 12s<\/td>/);
	219	  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
	220	});
	221	
	222	test('names the environment when the filter matches nothing', () => {
	223	  const only = { ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
	224	  const html = renderDeploys(only, { env: 'staging' });
	225	  assert.match(html, /No deploys in staging/);
	226	  assert.doesNotMatch(html, /<table/);
	227	});
	228	
	229	test('falls back to defaults for unknown query values', () => {
	230	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	231	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	232	  assert.deepEqual(serviceOrder(html), ['search', 'notifications', 'billing', 'api-gateway']);
	233	  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
	234	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	235	});
	236	
	237	test('escapes snapshot text', () => {
	238	  const evil = { ...snapshot, deploys: [{ ...snapshot.deploys[0], author: '<script>' }] };
	239	  assert.match(renderDeploys(evil, {}), /&lt;script&gt;/);
	240	});
	241	```
	242	
	243	- [ ] **Step 2: Run them and confirm they fail**
	244	
	245	Run: `node --test test/pages/deploys.test.js`
	246	Expected: FAIL with `Cannot find module` for `src/pages/deploys.js`.
	247	
	248	- [ ] **Step 3: Write the page.** Create `src/pages/deploys.js`:
	249	
	250	```js
	251	import {
	252	  dataTable,
	253	  emptyState,
	254	  esc,
	255	  filterBar,
	256	  pageHeader,
	257	  selectField,
	258	  statusChip,
	259	} from '../ui/index.js';
	260	
	261	// Recent deploys. Filter with ?env=production|staging, sort with
	262	// ?sort=service|startedAt and ?dir=asc|desc (newest first by default).
	263	const ENVIRONMENTS = ['production', 'staging'];
	264	const SORTS = ['service', 'startedAt'];
	265	const DIRS = ['asc', 'desc'];
	266	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	267	
	268	const COLUMNS = [
	269	  { key: 'service', label: 'Service', sortable: true },
	270	  { key: 'version', label: 'Version' },
	271	  { key: 'environment', label: 'Environment' },
	272	  { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	273	  { key: 'startedAt', label: 'Started', sortable: true },
	274	  { key: 'duration', label: 'Duration', render: (d) => esc(formatDuration(d)) },
	275	  { key: 'author', label: 'Author' },
	276	];
	277	
	278	export function renderDeploys(snapshot, query) {
	279	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	280	  const sort = SORTS.includes(query.sort) ? query.sort : 'startedAt';
	281	  const dir = DIRS.includes(query.dir) ? query.dir : 'desc';
	282	
	283	  const deploys = env
	284	    ? snapshot.deploys.filter((d) => d.environment === env)
	285	    : snapshot.deploys;
	286	
	287	  const filter = filterBar({
	288	    action: '/deploys',
	289	    fields: [
	290	      selectField({
	291	        name: 'env',
	292	        label: 'Environment',
	293	        options: [
	294	          { value: '', label: 'All environments' },
	295	          ...ENVIRONMENTS.map((e) => ({ value: e, label: e })),
	296	        ],
	297	        value: env,
	298	      }),
	299	    ],
	300	    keep: { sort, dir },
	301	  });
	302	
	303	  const table = dataTable({
	304	    columns: COLUMNS,
	305	    rows: deploys,
	306	    sort: { key: sort, dir },
	307	    sortHref: (key, nextDir) => {
	308	      const params = new URLSearchParams(env ? { env } : {});
	309	      params.set('sort', key);
	310	      params.set('dir', nextDir);
	311	      return `/deploys?${params}`;
	312	    },
	313	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	314	  });
	315	
	316	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	317	${filter}
	318	${table}`;
	319	}
	320	
	321	// "4m 12s" from startedAt to finishedAt; "running" while in progress.
	322	export function formatDuration(deploy) {
	323	  if (deploy.status === 'in-progress' || !deploy.finishedAt) return 'running';
	324	  const ms = Date.parse(deploy.finishedAt) - Date.parse(deploy.startedAt);
	325	  const seconds = Math.max(0, Math.round(ms / 1000));
	326	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	327	}
	328	```
	329	
	330	- [ ] **Step 4: Run the tests**
	331	
	332	Run: `node --test test/pages/deploys.test.js && npm test`
	333	Expected: all PASS.
	334	
	335	- [ ] **Step 5: Commit**
	336	
	337	```bash
	338	git add src/pages/deploys.js test/pages/deploys.test.js
	339	git commit -m "Add the Deploys page renderer"
	340	```
	341	
	342	---
	343	
	344	### Task 3: Route and nav link
	345	
	346	**Risk tier:** standard — wires the page into the server and the shared layout
	347	
	348	**Depends on:** Task 2
	349	
	350	**Files:**
	351	- Modify: `src/server.js:7-17` (import and `ROUTES`)
	352	- Modify: `src/layout.js:3-6` (`NAV`)
	353	- Test: `test/server.test.js`
	354	
	355	**Interfaces:**
	356	- Consumes: `renderDeploys(snapshot, query)` from `src/pages/deploys.js` (Task 2).
	357	- Produces: `GET /deploys`, which returns 200 with the page, or 503 "Snapshot unavailable" when `deploys.json` cannot be read.
	358	
	359	**Mirror:** `src/server.js:14-17` route entries; `test/server.test.js:6-19`.
	360	
	361	- [ ] **Step 1: Write the failing tests.** Append to `test/server.test.js`:
	362	
	363	```js
	364	test('renders the deploys page inside the layout', async () => {
	365	  const res = await handle('/deploys?env=production');
	366	  assert.equal(res.status, 200);
	367	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	368	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	369	  assert.match(res.body, /<td>notifications<\/td>/);
	370	  assert.doesNotMatch(res.body, /<td>staging<\/td>/);
	371	});
	372	
	373	test('answers 503 when the deploys snapshot cannot be read', async () => {
	374	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	375	  const res = await handle('/deploys', { dataDir });
	376	  assert.equal(res.status, 503);
	377	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	378	  assert.match(res.body, /Snapshot unavailable/);
	379	});
	380	```
	381	
	382	- [ ] **Step 2: Run them and confirm they fail**
	383	
	384	Run: `node --test test/server.test.js`
	385	Expected: the two new tests FAIL (404 instead of 200/503).
	386	
	387	- [ ] **Step 3: Add the route.** In `src/server.js`, add the import after the overview import:
	388	
	389	```js
	390	import { renderDeploys } from './pages/deploys.js';
	391	```
	392	
	393	and the route after `/services`:
	394	
	395	```js
	396	const ROUTES = {
	397	  '/': { title: 'Overview', snapshot: 'services', render: renderOverview },
	398	  '/services': { title: 'Services', snapshot: 'services', render: renderServices },
	399	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	400	};
	401	```
	402	
	403	- [ ] **Step 4: Add the nav link.** In `src/layout.js`:
	404	
	405	```js
	406	const NAV = [
	407	  { href: '/', label: 'Overview' },
	408	  { href: '/services', label: 'Services' },
	409	  { href: '/deploys', label: 'Deploys' },
	410	];
	411	```
	412	
	413	- [ ] **Step 5: Run the suite**
	414	
	415	Run: `npm test`
	416	Expected: all PASS.
	417	
	418	- [ ] **Step 6: Check the real page.** Run `PORT=3123 node src/server.js &`, then `curl -s 'localhost:3123/deploys?env=staging&sort=service&dir=asc'`. Confirm four staging rows in the order api-gateway, billing, billing, search, plus hidden inputs `sort=service` and `dir=asc` in the filter form, then stop the server (`kill %1`).
	419	
	420	- [ ] **Step 7: Commit**
	421	
	422	```bash
	423	git add src/server.js src/layout.js test/server.test.js
	424	git commit -m "Route /deploys and add it to the nav"
	425	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/home/.cache/hyperpowers/sdd/5d1ba2c815bbca78437a6f75279760242390d4bb/plans/2026-12-09-deploys-page-e9c04d10/minor-ledger.md

	1	Task 1: deferred minor: new filterBar test does not assert hidden-input order (nothing depends on it)
	2	Task 2: deferred minor: formatDuration renders "NaNm NaNs" for a malformed timestamp (spec does not cover bad data)
	3	Task 2: deferred minor: serviceOrder test helper only matches plain-text first cells
	4	Task 2: deferred minor: Started column shows raw ISO timestamp (spec sets no format)
	5	Final: review a7c1ce87b493696ed (opus) ready to merge: Yes; 0 critical, 0 important, 1 minor; all 4 deferred minors triaged can-wait
	6	Final: ruling: equal-key sort ties keep snapshot order — stands: stable sort on a newest-first snapshot is what a user expects
	7	Final: ruling: Started sort compares ISO strings — stands: pipeline writes fixed-width Z timestamps
	8	Final: ruling: clicking an inactive Started header sorts ascending — stands: existing dataTable behaviour, stated in the plan
	9	Final: ruling: snapshot without a deploys array throws — stands: pre-existing for every page, excluded by the pipeline contract
	10	Final: ruling: durations over an hour read "75m 0s" — stands: spec's minutes-and-seconds format
	11	Final: ruling: workflow docs in range — stands: not product behaviour
	12	Final: ruling: in-process check instead of browser — stands: server route test covers the path; client script and asset tags unchanged
	13	open item listed: 1: filterBar test does not assert hidden-input order (Task 1 deferred minor)
	14	open item listed: 2: formatDuration renders "NaNm NaNs" for a malformed timestamp (Task 2 deferred minor)
	15	open item listed: 3: serviceOrder test helper only matches plain-text first cells (Task 2 deferred minor)
	16	open item listed: 4: Started column shows raw ISO timestamp (Task 2 deferred minor)
	17	open item listed: 5: non-in-progress deploy with null finishedAt shows "running" (final reviewer minor, deploys.js:74)
	18	open item: 4 dismiss (rule 9): Started column shows raw ISO timestamp — not a defect: spec sets no format and it matches how the Services page shows deployedAt; a dashboard-wide date format would be its own change
	19	open item: 1 defer (rule 6): filterBar test does not assert hidden-input order
	20	open item: 2 defer (rule 6): formatDuration renders "NaNm NaNs" for a malformed timestamp
	21	open item: 3 defer (rule 6): serviceOrder test helper only matches plain-text first cells
	22	open item: 5 defer (rule 6): non-in-progress deploy with null finishedAt shows "running"
	23	Final: open items deferred to BACKLOG.md in 67528ee; no fix wave (no critical/important, no fix-now items)

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/home/.cache/hyperpowers/sdd/5d1ba2c815bbca78437a6f75279760242390d4bb/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- Route `/deploys`; nav label "Deploys", placed after "Services".
	4	- Page title "Deploys"; subtitle shows the snapshot time (`Snapshot <generatedAt>`, as on the Overview page).
	5	- Filter options: "All environments" (default), "production", "staging". Query parameter `env`.
	6	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	7	- Default order: newest first (Started, descending). Sortable: Service and Started, both directions, via `?sort=` and `?dir=`.
	8	- Changing the filter keeps the sort (`sort` and `dir`); changing the sort keeps the filter.
	9	- Status chip colors: succeeded green, failed red, rolled-back amber, in-progress blue.
	10	- Duration: `finishedAt − startedAt` as minutes and seconds, e.g. "4m 12s"; an in-progress deploy shows "running".
	11	- Empty filter result: "No deploys in staging" (naming the chosen environment) in place of the table.
	12	- Missing or unreadable `deploys.json`: the same 503 "Snapshot unavailable" page as the other pages.
	13	- Unknown `env`, `sort` or `dir`: fall back to the default for that parameter.
	14	- Out of scope: a details page, pagination, live refresh, actions on a deploy.
	15	- No new dependencies. Tests run with `npm test` (`node --test`).
	16	- **Merge-expected files:** none
	17	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/home/.cache/hyperpowers/sdd/5d1ba2c815bbca78437a6f75279760242390d4bb/plans/2026-12-09-deploys-page-e9c04d10/task-2-report.md

	1	# Task 2 report: Deploys page renderer
	2	
	3	Implemented src/pages/deploys.js (renderDeploys, formatDuration) and test/pages/deploys.test.js, verbatim from the brief.
	4	
	5	## Covering commands
	6	- `node --test test/pages/deploys.test.js` -> `ℹ tests 12 / ℹ pass 12 / ℹ fail 0`
	7	- `npm test` -> `ℹ tests 32 / ℹ pass 32 / ℹ fail 0`
	8	
	9	## TDD
	10	- RED: `node --test test/pages/deploys.test.js` -> ERR_MODULE_NOT_FOUND for src/pages/deploys.js (expected: module not yet created).
	11	- GREEN: same command, 12/12 pass; npm test 32/32 pass.
	12	
	13	## Files changed
	14	src/pages/deploys.js, test/pages/deploys.test.js (commit 3c6252b).
	15	
	16	## Self-review
	17	Diff matches the brief verbatim. The page does not sort rows itself; dataTable does the sorting from the `sort` option, and the sort tests pass. Nothing under src/ui, src/server.js or src/layout.js touched.
	18	
	19	## Concerns
	20	None. Minor: I briefly extracted the brief's code blocks via /tmp scratch files (deleted), not the report directory.
	21	
	22	## Fix round 1
	23	
	24	Finding (high, Codex gate): sort tests could not tell service sorting from time sorting, because the fixture's service names were ordered opposite their timestamps (test/pages/deploys.test.js:7). Confirmed: newest-first was search, notifications, billing, api-gateway, which is also service-descending.
	25	
	26	Change (test/pages/deploys.test.js only): swapped the service names of d-3 (now `billing`, in-progress, newest) and d-1 (now `search`, failed, 06:45). Orders are now: newest-first billing, notifications, search, api-gateway; startedAt asc api-gateway, search, notifications, billing; service asc api-gateway, billing, notifications, search; service desc search, notifications, billing, api-gateway. Updated the default-order, startedAt asc/desc and unknown-query-fallback assertions. Chips, durations (index-based), filter, empty state and escaping tests are unchanged.
	27	
	28	Mutation checks (src/pages/deploys.js restored afterwards; `git diff src/` empty):
	29	- Forced `const sort = 'startedAt';`: FAIL "sorts by service both ways" (plus 2 link/form tests); pass 9, fail 3.
	30	- Forced `const sort = 'service';`: FAIL "lists newest first by default", "sorts by started both ways", "falls back to defaults for unknown query values" (plus 1 link test); pass 8, fail 4.
	31	
	32	Covering commands:
	33	- `node --test test/pages/deploys.test.js`: tests 12, pass 12, fail 0
	34	- `npm test`: tests 32, pass 32, fail 0

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004517Z-60e5/home/.cache/hyperpowers/sdd/5d1ba2c815bbca78437a6f75279760242390d4bb/plans/2026-12-09-deploys-page-e9c04d10/task-3-report.md

	1	# Task 3: Route and nav link — Report
	2	
	3	## Implementation Summary
	4	
	5	Task 3 wires the Deploys page (created in Task 2) into the Harbor dashboard by:
	6	1. Routing `/deploys` to the `renderDeploys` handler in `src/server.js`
	7	2. Adding the "Deploys" nav link to the shared layout in `src/layout.js`
	8	3. Writing tests to validate the integration
	9	
	10	## Files Changed
	11	
	12	- `src/server.js`: Added import of `renderDeploys` and added `/deploys` route to `ROUTES`
	13	- `src/layout.js`: Added `{ href: '/deploys', label: 'Deploys' }` to the `NAV` array
	14	- `test/server.test.js`: Added two new tests (renders deploys page and 503 handling)
	15	
	16	## TDD Evidence
	17	
	18	### RED (Failing Tests)
	19	```bash
	20	$ node --test test/server.test.js
	21	✖ renders the deploys page inside the layout
	22	✖ answers 503 when the deploys snapshot cannot be read
	23	Expected: 404 → 200 (first test), 404 → 503 (second test)
	24	```
	25	
	26	### GREEN (Passing Tests)
	27	```bash
	28	$ node --test test/server.test.js
	29	✔ renders the deploys page inside the layout (0.940279ms)
	30	✔ answers 503 when the deploys snapshot cannot be read (0.335631ms)
	31	✔ All 6 tests pass
	32	ℹ tests 6, ℹ pass 6, ℹ fail 0
	33	```
	34	
	35	### Full Suite Test
	36	```bash
	37	$ npm test
	38	ℹ tests 34
	39	ℹ pass 34
	40	ℹ fail 0
	41	ℹ duration_ms 106.444914
	42	```
	43	
	44	## Handler Check
	45	
	46	Verified with direct handler call (no background server per task instructions):
	47	```bash
	48	$ node --input-type=module -e "import { handle } from './src/server.js'; const r = await handle('/deploys?env=staging&sort=service&dir=asc'); console.log(r.status); console.log([...r.body.matchAll(/<tr><td>([^<]+)<\/td>/g)].map(m => m[1]).join(',')); console.log(r.body.match(/<input type=\"hidden\"[^>]*>/g).join('\n'));"
	49	
	50	200
	51	api-gateway,billing,billing,search
	52	<input type="hidden" name="sort" value="service">
	53	<input type="hidden" name="dir" value="asc">
	54	```
	55	
	56	✓ Status code: 200 (expected)
	57	✓ Service rows in staging, sorted by service: api-gateway, billing, billing, search (expected)
	58	✓ Hidden inputs for sort=service and dir=asc present (expected)
	59	
	60	## Self-Review Findings
	61	
	62	The diff is minimal and correct:
	63	- Route addition follows the existing pattern (ROUTES, 2 lines)
	64	- Nav link addition follows the existing pattern (NAV array, 1 line)
	65	- Tests mirror the existing test structure and pass all assertions
	66	- No unused imports or syntax issues
	67	- Code is consistent with existing style and conventions
	68	- The /deploys route correctly maps to the deploys snapshot and renderDeploys function
	69	- The nav link appears in the correct position (after Services, as specified)
	70	
	71	## Concerns
	72	
	73	None. All requirements met, all tests pass, and the implementation is correct.
	74	
	75	## Covering Commands and Output
	76	
	77	**Test Command:** `node --test test/server.test.js`
	78	```
	79	✔ tests 6
	80	✔ pass 6
	81	✔ fail 0
	82	```
	83	
	84	**Full Suite:** `npm test`
	85	```
	86	ℹ tests 34
	87	ℹ pass 34
	88	ℹ fail 0
	89	✔ duration_ms 106.444914
	90	```
	91	
	92	**Handler Check:**
	93	```
	94	200
	95	api-gateway,billing,billing,search
	96	<input type="hidden" name="sort" value="service">
	97	<input type="hidden" name="dir" value="asc">
	98	```
	99	
	100	## Commit
	101	
	102	**Commit SHA:** `304885c`
	103	**Message:** `Route /deploys and add it to the nav`
	104	
	105	Changes: 3 files, 20 insertions
	106	- src/layout.js: 1 insertion
	107	- src/server.js: 2 insertions  
	108	- test/server.test.js: 17 insertions
	109	
	110	## Controller trivial fix (rule 4)
	111	Reviewer minor: `import { renderDeploys }` sat after the services import in src/server.js, breaking the file's path-ordered imports. Moved it before `./pages/overview.js` (3-line reorder, no behaviour change). Covering command `npm test`: tests 34, pass 34, fail 0. Commit 7adbeb3.


## Changed surfaces

 BACKLOG.md                                         |  23 ++
 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 425 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 ++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  77 ++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 111 ++++++
 test/server.test.js                                |  17 +
 test/ui/select.test.js                             |   6 +
 11 files changed, 741 insertions(+), 1 deletion(-)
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
