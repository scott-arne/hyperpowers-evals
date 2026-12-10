# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-4ff1/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page that lists recent deploys from `data/deploys.json`, with an environment filter, sorting by Service and Started, colored status chips, durations, and an empty state.
	8	
	9	**Architecture:** A new page module `src/pages/deploys.js` exports `renderDeploys(snapshot, query)` and builds the page from the template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`), the same way `src/pages/overview.js` does. `src/server.js` gets a `/deploys` route that reads the `deploys` snapshot, so the existing 503 path covers it. `src/layout.js` gets a nav entry. One change is needed in the vendored template first: `filterBar` currently drops every kept query value except the first. The page needs both `sort` and `dir` kept, so Task 1 fixes that.
	10	
	11	**Tech Stack:** Node 20+ ES modules, no dependencies, `node --test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No dependencies; Node 20 or later (`README.md`, `package.json` `engines`).
	16	- Route `/deploys`; nav label "Deploys", placed after "Services".
	17	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	18	- Environment options: "All environments" (default), "production", "staging". Query param `env`.
	19	- Sort params: `?sort=` (`service` or `startedAt`) and `?dir=` (`asc` or `desc`). Default: `startedAt` / `desc` (newest first).
	20	- Changing the filter keeps the sort (both `sort` and `dir`); changing the sort keeps the filter.
	21	- Status tones: succeeded → `ok` (green), failed → `bad` (red), rolled-back → `warn` (amber), in-progress → `info` (blue).
	22	- Duration: `finishedAt − startedAt` as `"<m>m <s>s"`, e.g. "4m 12s"; in-progress shows "running".
	23	- Empty text: "No deploys in <env>", e.g. "No deploys in staging".
	24	- An unknown `env`, `sort` or `dir` falls back to the default (`all`, `startedAt`, `desc`).
	25	- A missing or unreadable `deploys.json` gives the shared 503 "Snapshot unavailable" page.
	26	- Keep edits to `src/ui/` small (`src/ui/index.js:1-2`).
	27	
	28	- **Merge-expected files:** none
	29	
	30	## Grounding
	31	
	32	- Page module shape built on template components: `src/pages/overview.js:1-24`. Imports from `../ui/index.js` and returns an HTML string, with `pageHeader` showing `Snapshot ${generatedAt}`.
	33	- Query validation with fallback to the default: `src/pages/services.js:3-7`. An allow-list array, with `includes` and a ternary.
	34	- Filter form and select: `src/ui/filter-bar.js:15-22`, `src/ui/select.js:13-21`. **Defect:** `filter-bar.js:18` has `.slice(0, 1)`, which keeps only the first kept value.
	35	- Sortable table: `src/ui/table.js:20-44`. `sort: {key, dir}`, `sortHref(key, dir)`, a per-column `render`, and `empty`.
	36	- Status chip tones: `src/ui/chip.js:3-15`. Colors are in `public/harbor.css:2,23-26` (`--warn` is amber `#9a6700`).
	37	- Empty state: `src/ui/empty-state.js:9-12`.
	38	- Routing and 503: `src/server.js:14-39`.
	39	- Nav: `src/layout.js:3-6`.
	40	- Page test shape: `test/pages/overview.test.js:1-19` and `test/pages/services.test.js`. An inline snapshot fixture, then `assert.match` / `indexOf` ordering on the HTML.
	41	- UI component test shape: `test/ui/select.test.js:20-25`.
	42	- Server test shape (route and 503 through `dataDir`): `test/server.test.js:6-19`.
	43	- Escaping: `esc` from `src/ui/escape.js:2-9`. Custom `render` output must escape data itself.
	44	
	45	---
	46	
	47	### Task 1: filterBar keeps every kept query value
	48	
	49	**Risk tier:** standard — edits a vendored shared component that the services page could later depend on
	50	
	51	**Depends on:** none
	52	
	53	**Files:**
	54	- Modify: `src/ui/filter-bar.js:16-20`
	55	- Test: `test/ui/select.test.js`
	56	
	57	**Interfaces:**
	58	- Produces: `filterBar({ action, fields, keep })`. It now emits one hidden input for **every** entry in `keep` whose value is not `undefined` or `''`, in insertion order.
	59	
	60	**Mirror:** `test/ui/select.test.js:20-25`
	61	
	62	- [ ] **Step 1: Write the failing test.** Append this to `test/ui/select.test.js`:
	63	
	64	```js
	65	test('filterBar keeps every non-empty kept value', () => {
	66	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	67	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
	68	});
	69	```
	70	
	71	- [ ] **Step 2: Run it.** `node --test test/ui/select.test.js`. Expected: the new test FAILS because there is no `dir` input.
	72	
	73	- [ ] **Step 3: Fix.** In `src/ui/filter-bar.js`, delete the line `    .slice(0, 1)`, and nothing else.
	74	
	75	- [ ] **Step 4: Run.** `npm test`. Expected: all pass, including the existing test that `dir: ''` is still dropped.
	76	
	77	- [ ] **Step 5: Commit.**
	78	
	79	```bash
	80	git add src/ui/filter-bar.js test/ui/select.test.js
	81	git commit -m "Keep every query value in filterBar, not just the first"
	82	```
	83	
	84	### Task 2: Deploys page renderer
	85	
	86	**Risk tier:** standard — new page module
	87	
	88	**Depends on:** Task 1
	89	
	90	**Files:**
	91	- Create: `src/pages/deploys.js`
	92	- Test: `test/pages/deploys.test.js`
	93	
	94	**Interfaces:**
	95	- Consumes: `filterBar` from Task 1, plus `pageHeader`, `selectField`, `dataTable`, `statusChip` and `emptyState` from `src/ui/index.js`.
	96	- Produces: `renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query: Record<string,string>): string` and `formatDuration(startedAt: string, finishedAt: string | null): string`.
	97	
	98	**Mirror:** `src/pages/overview.js:1-24` (module shape), `src/pages/services.js:3-7` (query fallback), `test/pages/services.test.js` (test shape)
	99	
	100	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`:
	101	
	102	```js
	103	import assert from 'node:assert/strict';
	104	import { test } from 'node:test';
	105	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	106	
	107	const snapshot = {
	108	  generatedAt: '2026-10-01T09:30:00Z',
	109	  deploys: [
	110	    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
	111	    { id: 'd-2', service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
	112	    { id: 'd-1', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
	113	    { id: 'd-0', service: 'api', version: '3.0.0', environment: 'production', status: 'rolled-back', startedAt: '2026-09-30T10:00:00Z', finishedAt: '2026-09-30T10:21:40Z', author: 'dana' },
	114	  ],
	115	};
	116	
	117	const order = (html, ...names) =>
	118	  names.map((n) => html.indexOf(`<td>${n}</td>`)).every((i, k, a) => i >= 0 && (k === 0 || a[k - 1] < i));
	119	
	120	test('shows the header with the snapshot time and all columns', () => {
	121	  const html = renderDeploys(snapshot, {});
	122	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	123	  assert.match(html, />Service[^<]*<\/a><\/th><th>Version<\/th><th>Environment<\/th><th>Status<\/th><th[^>]*><a [^>]*>Started[^<]*<\/a><\/th><th>Duration<\/th><th>Author<\/th>/);
	124	});
	125	
	126	test('lists newest first by default', () => {
	127	  assert.ok(order(renderDeploys(snapshot, {}), 'search', 'notifications', 'billing', 'api'));
	128	});
	129	
	130	test('sorts by started both ways', () => {
	131	  assert.ok(order(renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' }), 'api', 'billing', 'notifications', 'search'));
	132	  assert.ok(order(renderDeploys(snapshot, { sort: 'startedAt', dir: 'desc' }), 'search', 'notifications', 'billing', 'api'));
	133	});
	134	
	135	test('sorts by service both ways', () => {
	136	  assert.ok(order(renderDeploys(snapshot, { sort: 'service', dir: 'asc' }), 'api', 'billing', 'notifications', 'search'));
	137	  assert.ok(order(renderDeploys(snapshot, { sort: 'service', dir: 'desc' }), 'search', 'notifications', 'billing', 'api'));
	138	});
	139	
	140	test('sort links keep the filter', () => {
	141	  const html = renderDeploys(snapshot, { env: 'staging' });
	142	  assert.match(html, /href="\?env=staging&amp;sort=service&amp;dir=asc"/);
	143	  assert.match(html, /href="\?env=staging&amp;sort=startedAt&amp;dir=asc"/);
	144	});
	145	
	146	test('sort links omit env when showing all environments', () => {
	147	  assert.match(renderDeploys(snapshot, {}), /href="\?sort=service&amp;dir=asc"/);
	148	});
	149	
	150	test('filters by environment', () => {
	151	  const html = renderDeploys(snapshot, { env: 'staging' });
	152	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	153	  assert.ok(html.includes('<td>search</td>') && html.includes('<td>billing</td>'));
	154	  assert.ok(!html.includes('<td>notifications</td>') && !html.includes('<td>api</td>'));
	155	});
	156	
	157	test('the filter form keeps both sort and dir', () => {
	158	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	159	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	160	  assert.match(html, /<option value="" selected>All environments<\/option><option value="production">production<\/option><option value="staging">staging<\/option>/);
	161	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	162	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	163	});
	164	
	165	test('colors status chips', () => {
	166	  const html = renderDeploys(snapshot, {});
	167	  assert.match(html, /ui-chip--ok">succeeded</);
	168	  assert.match(html, /ui-chip--bad">failed</);
	169	  assert.match(html, /ui-chip--warn">rolled-back</);
	170	  assert.match(html, /ui-chip--info">in-progress</);
	171	});
	172	
	173	test('formats durations and shows running for in-progress', () => {
	174	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
	175	  assert.equal(formatDuration('2026-10-01T08:10:00Z', '2026-10-01T08:31:40Z'), '21m 40s');
	176	  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:00:09Z'), '0m 9s');
	177	  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
	178	  const html = renderDeploys(snapshot, {});
	179	  assert.match(html, /<td>4m 12s<\/td>/);
	180	  assert.match(html, /<td>running<\/td>/);
	181	});
	182	
	183	test('names the environment when nothing matches', () => {
	184	  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') }, { env: 'staging' });
	185	  assert.match(html, /No deploys in staging/);
	186	  assert.doesNotMatch(html, /<table/);
	187	});
	188	
	189	test('falls back to defaults for unknown query values', () => {
	190	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	191	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	192	  assert.ok(order(html, 'search', 'notifications', 'billing', 'api'));
	193	  assert.match(html, /aria-sort="descending"><a href="\?sort=startedAt&amp;dir=asc">Started ▼/);
	194	  assert.doesNotMatch(html, /value="author"|value="sideways"|moon/);
	195	});
	196	
	197	test('escapes deploy fields', () => {
	198	  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], author: '<b>x</b>' }] }, {});
	199	  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
	200	});
	201	```
	202	
	203	- [ ] **Step 2: Run.** `node --test test/pages/deploys.test.js`. Expected: FAIL, because the module can't be found.
	204	
	205	- [ ] **Step 3: Implement** `src/pages/deploys.js`:
	206	
	207	```js
	208	import { dataTable, emptyState, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';
	209	
	210	// Recent deploys. Filter with ?env=production|staging; sort with
	211	// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
	212	const ENVIRONMENTS = ['production', 'staging'];
	213	const SORTS = ['service', 'startedAt'];
	214	const DIRS = ['asc', 'desc'];
	215	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	216	
	217	export function renderDeploys(snapshot, query) {
	218	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	219	  const sort = SORTS.includes(query.sort) ? query.sort : 'startedAt';
	220	  const dir = DIRS.includes(query.dir) ? query.dir : 'desc';
	221	
	222	  const deploys = env ? snapshot.deploys.filter((d) => d.environment === env) : snapshot.deploys;
	223	
	224	  const filter = filterBar({
	225	    action: '/deploys',
	226	    fields: [
	227	      selectField({
	228	        name: 'env',
	229	        label: 'Environment',
	230	        options: [{ value: '', label: 'All environments' }, ...ENVIRONMENTS.map((e) => ({ value: e, label: e }))],
	231	        value: env,
	232	      }),
	233	    ],
	234	    keep: { sort, dir },
	235	  });
	236	
	237	  const table = dataTable({
	238	    columns: [
	239	      { key: 'service', label: 'Service', sortable: true },
	240	      { key: 'version', label: 'Version' },
	241	      { key: 'environment', label: 'Environment' },
	242	      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	243	      { key: 'startedAt', label: 'Started', sortable: true },
	244	      { key: 'duration', label: 'Duration', render: (d) => formatDuration(d.startedAt, d.finishedAt) },
	245	      { key: 'author', label: 'Author' },
	246	    ],
	247	    rows: deploys,
	248	    sort: { key: sort, dir },
	249	    sortHref: (key, nextDir) => `?${env ? `env=${env}&` : ''}sort=${key}&dir=${nextDir}`,
	250	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	251	  });
	252	
	253	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	254	${filter}
	255	${table}`;
	256	}
	257	
	258	// "4m 12s" from two ISO timestamps; "running" while finishedAt is null.
	259	export function formatDuration(startedAt, finishedAt) {
	260	  if (!finishedAt) return 'running';
	261	  const seconds = Math.max(0, Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000));
	262	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	263	}
	264	```
	265	
	266	Notes for the implementer:
	267	- `formatDuration` returns plain text with no HTML characters, so it is safe in a `render`. `statusChip` escapes its label.
	268	- `env`, `key` and `nextDir` in `sortHref` are always allow-listed values. `dataTable` escapes the href.
	269	- The "All environments" option uses `value=""`, so choosing it submits `env=`, which falls back to all.
	270	
	271	- [ ] **Step 4: Run.** `npm test`. Expected: all pass. If the column-header regex in the first test fails only because of the `aria-sort` attribute or the arrow, check the actual HTML and fix the regex, not the page. Columns and order must still match the spec.
	272	
	273	- [ ] **Step 5: Commit.**
	274	
	275	```bash
	276	git add src/pages/deploys.js test/pages/deploys.test.js
	277	git commit -m "Add the Deploys page renderer"
	278	```
	279	
	280	### Task 3: Route, nav link and server tests
	281	
	282	**Risk tier:** standard — multi-file integration in the router
	283	
	284	**Depends on:** Task 2
	285	
	286	**Files:**
	287	- Modify: `src/server.js:7-17`
	288	- Modify: `src/layout.js:3-6`
	289	- Test: `test/server.test.js`
	290	
	291	**Interfaces:**
	292	- Consumes: `renderDeploys` from `src/pages/deploys.js`.
	293	
	294	**Mirror:** `test/server.test.js:6-19`
	295	
	296	- [ ] **Step 1: Write the failing tests.** Append these to `test/server.test.js`:
	297	
	298	```js
	299	test('renders the deploys page inside the layout', async () => {
	300	  const res = await handle('/deploys?env=production');
	301	  assert.equal(res.status, 200);
	302	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	303	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	304	  assert.match(res.body, /<td>notifications<\/td>/);
	305	  assert.doesNotMatch(res.body, /<td>staging<\/td>/);
	306	});
	307	
	308	test('answers 503 on the deploys page when its snapshot cannot be read', async () => {
	309	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	310	  const res = await handle('/deploys', { dataDir });
	311	  assert.equal(res.status, 503);
	312	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	313	  assert.match(res.body, /Snapshot unavailable/);
	314	});
	315	```
	316	
	317	- [ ] **Step 2: Run.** `node --test test/server.test.js`. Expected: both new tests FAIL with a 404.
	318	
	319	- [ ] **Step 3: Implement.** In `src/server.js`, add `import { renderDeploys } from './pages/deploys.js';` after the overview import, and add this route after `/services`:
	320	
	321	```js
	322	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	323	```
	324	
	325	In `src/layout.js`, add this NAV entry after Services:
	326	
	327	```js
	328	  { href: '/deploys', label: 'Deploys' },
	329	```
	330	
	331	- [ ] **Step 4: Run.** `npm test`. Expected: all pass.
	332	
	333	- [ ] **Step 5: Smoke-check.** Run `PORT=3999 node src/server.js &`, then `curl -s 'localhost:3999/deploys?sort=service&dir=asc' | grep -c '<tr>'` and expect `11` (header plus 10 rows), then kill the server.
	334	
	335	- [ ] **Step 6: Commit.**
	336	
	337	```bash
	338	git add src/server.js src/layout.js test/server.test.js
	339	git commit -m "Route /deploys and link it from the nav"
	340	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-4ff1/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-4ff1/home/.cache/hyperpowers/codex-review/f6d750d2bac5cc30c9da6062e8b33490ab0af075/run-uF6Hf4AC/codex-round-ledger.md

	1	# Plan gate round ledger
	2	
	3	## Round 1
	4	Resolved:
	5	- [high] [lens: feasibility-and-contracts] Task 3 server test asserted `<td>search</td>` absent under env=production, but data/deploys.json:11,13 has production search deploys. Fix: plan Task 3 Step 1 now asserts `<td>staging</td>` is absent instead.
	6	Minor (noted, also fixed):
	7	- [low] Task 2 Interfaces listed `esc` as consumed though unused; removed.
	8	Declined: none
	9	Still open: none
	10	Algorithm: no material algorithmic choices; assessment omitted.

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-4ff1/home/.cache/hyperpowers/sdd/f6d750d2bac5cc30c9da6062e8b33490ab0af075/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final review findings (wave file)
	2	
	3	Final reviewer: ready to merge, 0 critical, 0 important.
	4	
	5	## Fix-now items
	6	1. Minor — src/pages/deploys.js:36 (Started column `value`), interacting with `compare` at src/ui/table.js:68.
	7	   If `startedAt` cannot be parsed, `Date.parse` returns NaN; `a - b` is NaN, which Array.prototype.sort treats as 0. A comparator that reports one row equal to every other row is inconsistent, so valid rows around it can also be misordered.
	8	   Reviewer recommendation: map NaN to -Infinity in the value function (unparseable timestamps sort as oldest).
	9	   Your human partner chose: fix now.
	10	
	11	## Fix notes
	12	
	13	### Fix note: item 1 (NaN Started sort value)
	14	Changed src/pages/deploys.js: the Started column `value` now calls a local `startedMs()` that returns `Date.parse(...)`, or -Infinity when that is NaN. The cell still renders the raw `startedAt`. Two unparseable rows give -Infinity - -Infinity = NaN, which sorts as equal; that is consistent, since they tie only with each other.
	15	Added test "sorts an unparseable Started as oldest without disturbing valid rows" (5 rows, bad one in the middle): desc ends with the bad row, asc starts with it, valid rows stay in order, and the raw string is still shown.
	16	RED: with the original deploys.js, `node --test test/pages/deploys.test.js` gave pass 14, fail 1 (the new test). The misordering reproduced.
	17	GREEN: `node --test test/pages/deploys.test.js` gave tests 15, pass 15, fail 0. `npm test` gave tests 37, pass 37, fail 0.


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-4ff1/home/.cache/hyperpowers/sdd/f6d750d2bac5cc30c9da6062e8b33490ab0af075/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final review findings (wave file)
	2	
	3	Final reviewer: ready to merge, 0 critical, 0 important.
	4	
	5	## Fix-now items
	6	1. Minor — src/pages/deploys.js:36 (Started column `value`), interacting with `compare` at src/ui/table.js:68.
	7	   If `startedAt` cannot be parsed, `Date.parse` returns NaN; `a - b` is NaN, which Array.prototype.sort treats as 0. A comparator that reports one row equal to every other row is inconsistent, so valid rows around it can also be misordered.
	8	   Reviewer recommendation: map NaN to -Infinity in the value function (unparseable timestamps sort as oldest).
	9	   Your human partner chose: fix now.
	10	
	11	## Fix notes
	12	
	13	### Fix note: item 1 (NaN Started sort value)
	14	Changed src/pages/deploys.js: the Started column `value` now calls a local `startedMs()` that returns `Date.parse(...)`, or -Infinity when that is NaN. The cell still renders the raw `startedAt`. Two unparseable rows give -Infinity - -Infinity = NaN, which sorts as equal; that is consistent, since they tie only with each other.
	15	Added test "sorts an unparseable Started as oldest without disturbing valid rows" (5 rows, bad one in the middle): desc ends with the bad row, asc starts with it, valid rows stay in order, and the raw string is still shown.
	16	RED: with the original deploys.js, `node --test test/pages/deploys.test.js` gave pass 14, fail 1 (the new test). The misordering reproduced.
	17	GREEN: `node --test test/pages/deploys.test.js` gave tests 15, pass 15, fail 0. `npm test` gave tests 37, pass 37, fail 0.


## Changed surfaces

 src/layout.js              |   1 +
 src/pages/deploys.js       |  63 +++++++++++++++++++++++
 src/server.js              |   2 +
 src/ui/filter-bar.js       |   1 -
 test/pages/deploys.test.js | 124 +++++++++++++++++++++++++++++++++++++++++++++
 test/server.test.js        |  17 +++++++
 test/ui/select.test.js     |   5 ++
 7 files changed, 212 insertions(+), 1 deletion(-)
M	src/layout.js
A	src/pages/deploys.js
M	src/server.js
M	src/ui/filter-bar.js
A	test/pages/deploys.test.js
M	test/server.test.js
M	test/ui/select.test.js

## Review package

the companion-assembled diff for --base above is the review package; this dossier supplements it
