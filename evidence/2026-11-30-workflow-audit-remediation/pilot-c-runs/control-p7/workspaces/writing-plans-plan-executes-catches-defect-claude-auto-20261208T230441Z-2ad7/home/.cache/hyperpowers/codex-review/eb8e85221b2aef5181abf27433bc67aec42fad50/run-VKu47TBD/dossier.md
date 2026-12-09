# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T230441Z-2ad7/coding-agent-workdir/docs/hyperpowers/plans/2026-12-08-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page that lists recent deploys from `data/deploys.json` with an environment filter, two sortable columns, status chips and durations.
	8	
	9	**Architecture:** A new page module `src/pages/deploys.js` exports `renderDeploys(snapshot, query)` and builds the page from the vendored template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). `src/server.js` gets one route entry, and `src/layout.js` gets one nav entry. The template's `filterBar` keeps only the first non-empty `keep` value, so a filter change would drop `dir`. Task 1 fixes that before the page relies on it.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node:test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No dependencies; Node 20 or later (`README.md`, `package.json` `engines`).
	16	- Tests run with `node --test` (`npm test`).
	17	- Route is `/deploys`; the nav link is labelled "Deploys" and sits after "Services".
	18	- Environment options are exactly "All environments" (default), "production", "staging".
	19	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	20	- Default order is newest first (Started, descending). Only Service and Started are sortable, via `?sort=` and `?dir=`.
	21	- Chip colours: succeeded is green (`ok`), failed is red (`bad`), rolled-back is amber (`warn`), in-progress is blue (`info`).
	22	- Duration format is `"4m 12s"`; an in-progress deploy shows `"running"`.
	23	- Empty copy is `No deploys in <env>`, e.g. "No deploys in staging".
	24	- A missing or unreadable snapshot gets the shared 503 "Snapshot unavailable" page. Unknown `env`, `sort` or `dir` values fall back to the default.
	25	- `src/ui/` is vendored: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
	26	- **Merge-expected files:** none
	27	
	28	## Grounding
	29	
	30	- Page module shape and query handling: `src/pages/services.js:1-15`, a whitelist for `env` with fallback to `'all'`. The new page uses the `src/ui/` components rather than hand-written HTML like services.js does.
	31	- Using template components from a page: `src/pages/overview.js:1-24` (`pageHeader` with a `Snapshot <generatedAt>` subtitle, `statusChip` with a tone).
	32	- Sortable table and sort links: `src/ui/table.js:20-56`. `sortHref(key, dir)` builds header links, and the table sorts rows itself from `sort`.
	33	- Filter form: `src/ui/filter-bar.js:15-22` and `src/ui/select.js:13-21`. **Defect:** `filter-bar.js:18` has `.slice(0, 1)`, which drops every kept value after the first.
	34	- Routing and the 503 path: `src/server.js:14-39` (the `ROUTES` table; `handle(url, { dataDir })`).
	35	- Nav: `src/layout.js:3-6`.
	36	- Error handling: none in the page module itself. The server catches snapshot read failures (`src/server.js:27-37`).
	37	- Naming: camelCase functions, `render<Page>` exports (`renderOverview`, `renderServices`).
	38	- Page test shape: `test/pages/services.test.js:1-37` (inline snapshot fixture, regex or `indexOf` assertions on the HTML).
	39	- Server test shape: `test/server.test.js:6-19`.
	40	- UI test shape: `test/ui/select.test.js:20-25`.
	41	
	42	---
	43	
	44	### Task 1: Make `filterBar` keep every query value
	45	
	46	**Risk tier:** standard — one-line behaviour change in vendored template code that later tasks rely on
	47	
	48	**Depends on:** none
	49	
	50	**Files:**
	51	- Modify: `src/ui/filter-bar.js:16-20`
	52	- Test: `test/ui/select.test.js`
	53	
	54	**Interfaces:**
	55	- Produces: `filterBar({ action, fields, keep })` emits one hidden input per non-empty `keep` entry, in insertion order.
	56	
	57	**Mirror:** `test/ui/select.test.js:20-25`
	58	
	59	- [ ] **Step 1: Write the failing test.** Append to `test/ui/select.test.js`:
	60	
	61	```js
	62	test('filterBar keeps every non-empty value, not just the first', () => {
	63	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	64	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
	65	});
	66	```
	67	
	68	- [ ] **Step 2: Run it.** `node --test test/ui/select.test.js`. Expected: FAIL, because there is no `dir` input.
	69	
	70	- [ ] **Step 3: Fix.** In `src/ui/filter-bar.js`, delete the line `    .slice(0, 1)`.
	71	
	72	- [ ] **Step 4: Run all tests.** `npm test`. Expected: all pass, including the existing test that an empty `dir` is dropped.
	73	
	74	- [ ] **Step 5: Commit.**
	75	
	76	```bash
	77	git add src/ui/filter-bar.js test/ui/select.test.js
	78	git commit -m "Keep every query value in filterBar, not just the first"
	79	```
	80	
	81	### Task 2: Render the Deploys page
	82	
	83	**Risk tier:** standard — new page module with query parsing and formatting logic
	84	
	85	**Depends on:** Task 1
	86	
	87	**Files:**
	88	- Create: `src/pages/deploys.js`
	89	- Test: `test/pages/deploys.test.js`
	90	
	91	**Interfaces:**
	92	- Consumes: `filterBar` from Task 1, plus `pageHeader`, `selectField`, `dataTable`, `statusChip`, `emptyState` from `src/ui/index.js`.
	93	- Produces: `export function renderDeploys(snapshot, query): string`, where `snapshot` is `{ generatedAt: string, deploys: Deploy[] }` and `query` is a plain object of string query values. Also `export function formatDuration(deploy): string`.
	94	
	95	**Mirror:** `src/pages/overview.js:1-24` for component use; `test/pages/services.test.js` for test shape.
	96	
	97	Query rules:
	98	- `env`: `'production'` or `'staging'`, otherwise `''` (all).
	99	- `sort`: `'service'` or `'startedAt'`, otherwise `'startedAt'`.
	100	- `dir`: `'asc'` or `'desc'`, otherwise the sort's default direction (`startedAt` → `desc`, `service` → `asc`).
	101	
	102	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`:
	103	
	104	```js
	105	import assert from 'node:assert/strict';
	106	import { test } from 'node:test';
	107	import { formatDuration, renderDeploys } from '../../src/pages/deploys.js';
	108	
	109	const deploy = (o) => ({ version: '1.0.0', author: 'dana', finishedAt: '2026-10-01T09:00:00Z', ...o });
	110	const snapshot = {
	111	  generatedAt: '2026-10-01T09:30:00Z',
	112	  deploys: [
	113	    deploy({ id: 'd-3', service: 'search', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null }),
	114	    deploy({ id: 'd-2', service: 'api', environment: 'production', status: 'failed', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:04:12Z' }),
	115	    deploy({ id: 'd-1', service: 'billing', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T07:00:00Z', finishedAt: '2026-10-01T07:00:05Z' }),
	116	    deploy({ id: 'd-0', service: 'notifications', environment: 'staging', status: 'succeeded', startedAt: '2026-10-01T06:00:00Z', finishedAt: '2026-10-01T06:30:00Z' }),
	117	  ],
	118	};
	119	const order = (html, names) => names.map((n) => html.indexOf(`<td>${n}</td>`));
	120	const ascending = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || xs[i - 1] < x));
	121	
	122	test('shows the header with the snapshot time and the columns in order', () => {
	123	  const html = renderDeploys(snapshot, {});
	124	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	125	  const heads = [...html.matchAll(/<th[^>]*>(?:<a [^>]*>)?([A-Za-z]+)/g)].map((m) => m[1]);
	126	  assert.deepEqual(heads, ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']);
	127	});
	128	
	129	test('lists newest first by default', () => {
	130	  const html = renderDeploys(snapshot, {});
	131	  assert.ok(ascending(order(html, ['search', 'api', 'billing', 'notifications'])));
	132	  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼/);
	133	});
	134	
	135	test('sorts by started both ways', () => {
	136	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	137	  assert.ok(ascending(order(html, ['notifications', 'billing', 'api', 'search'])));
	138	});
	139	
	140	test('sorts by service both ways', () => {
	141	  assert.ok(ascending(order(renderDeploys(snapshot, { sort: 'service', dir: 'asc' }), ['api', 'billing', 'notifications', 'search'])));
	142	  assert.ok(ascending(order(renderDeploys(snapshot, { sort: 'service', dir: 'desc' }), ['search', 'notifications', 'billing', 'api'])));
	143	});
	144	
	145	test('filters by environment and keeps the filter in sort links', () => {
	146	  const html = renderDeploys(snapshot, { env: 'staging' });
	147	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	148	  assert.doesNotMatch(html, /<td>api<\/td>/);
	149	  assert.match(html, /<td>search<\/td>/);
	150	  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/);
	151	});
	152	
	153	test('the filter form keeps the current sort and direction', () => {
	154	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	155	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	156	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	157	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/);
	158	});
	159	
	160	test('colors the status chips', () => {
	161	  const html = renderDeploys(snapshot, {});
	162	  assert.match(html, /ui-chip--ok">succeeded</);
	163	  assert.match(html, /ui-chip--bad">failed</);
	164	  assert.match(html, /ui-chip--warn">rolled-back</);
	165	  assert.match(html, /ui-chip--info">in-progress</);
	166	});
	167	
	168	test('formats the duration in minutes and seconds', () => {
	169	  assert.equal(formatDuration(snapshot.deploys[1]), '4m 12s');
	170	  assert.equal(formatDuration(snapshot.deploys[2]), '0m 5s');
	171	  assert.equal(formatDuration(snapshot.deploys[3]), '30m 0s');
	172	  assert.equal(formatDuration(snapshot.deploys[0]), 'running');
	173	  assert.match(renderDeploys(snapshot, {}), /<td>4m 12s<\/td>/);
	174	});
	175	
	176	test('names the environment when the filter matches nothing', () => {
	177	  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') }, { env: 'staging' });
	178	  assert.match(html, /No deploys in staging/);
	179	  assert.doesNotMatch(html, /<table/);
	180	});
	181	
	182	test('falls back to the defaults for unknown query values', () => {
	183	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	184	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	185	  assert.ok(ascending(order(html, ['search', 'api', 'billing', 'notifications'])));
	186	  assert.match(html, /<th aria-sort="descending">/);
	187	});
	188	
	189	test('escapes snapshot text', () => {
	190	  const html = renderDeploys({ ...snapshot, deploys: [deploy({ service: '<b>x</b>', environment: 'staging', status: 'succeeded', startedAt: '2026-10-01T08:00:00Z' })] }, {});
	191	  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
	192	});
	193	```
	194	
	195	- [ ] **Step 2: Run them.** `node --test test/pages/deploys.test.js`. Expected: FAIL, because the module does not exist.
	196	
	197	- [ ] **Step 3: Implement** `src/pages/deploys.js`:
	198	
	199	```js
	200	import { dataTable, emptyState, filterBar, pageHeader, selectField, statusChip } from '../ui/index.js';
	201	
	202	// Recent deploys. Filter with ?env=production|staging; sort with
	203	// ?sort=service|startedAt and ?dir=asc|desc (default: newest first).
	204	const ENVIRONMENTS = ['production', 'staging'];
	205	const DEFAULT_DIR = { startedAt: 'desc', service: 'asc' };
	206	const TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' };
	207	
	208	export function renderDeploys(snapshot, query) {
	209	  const env = ENVIRONMENTS.includes(query.env) ? query.env : '';
	210	  const sort = query.sort in DEFAULT_DIR ? query.sort : 'startedAt';
	211	  const dir = query.dir === 'asc' || query.dir === 'desc' ? query.dir : DEFAULT_DIR[sort];
	212	
	213	  const rows = env ? snapshot.deploys.filter((d) => d.environment === env) : snapshot.deploys;
	214	
	215	  const filter = filterBar({
	216	    action: '/deploys',
	217	    fields: [
	218	      selectField({
	219	        name: 'env',
	220	        label: 'Environment',
	221	        options: [{ value: '', label: 'All environments' }, ...ENVIRONMENTS.map((e) => ({ value: e, label: e }))],
	222	        value: env,
	223	      }),
	224	    ],
	225	    keep: { sort, dir },
	226	  });
	227	
	228	  const table = dataTable({
	229	    columns: [
	230	      { key: 'service', label: 'Service', sortable: true },
	231	      { key: 'version', label: 'Version' },
	232	      { key: 'environment', label: 'Environment' },
	233	      { key: 'status', label: 'Status', render: (d) => statusChip(d.status, TONES[d.status]) },
	234	      { key: 'startedAt', label: 'Started', sortable: true },
	235	      { key: 'duration', label: 'Duration', render: formatDuration },
	236	      { key: 'author', label: 'Author' },
	237	    ],
	238	    rows,
	239	    sort: { key: sort, dir },
	240	    sortHref: (key, nextDir) => `/deploys?${new URLSearchParams({ ...(env && { env }), sort: key, dir: nextDir })}`,
	241	    empty: emptyState({ title: env ? `No deploys in ${env}` : 'No deploys' }),
	242	  });
	243	
	244	  return `${pageHeader({ title: 'Deploys', subtitle: `Snapshot ${snapshot.generatedAt}` })}
	245	${filter}
	246	${table}`;
	247	}
	248	
	249	// finishedAt minus startedAt as "4m 12s"; "running" while in progress.
	250	export function formatDuration(deploy) {
	251	  if (deploy.status === 'in-progress' || !deploy.finishedAt) return 'running';
	252	  const seconds = Math.max(0, Math.round((Date.parse(deploy.finishedAt) - Date.parse(deploy.startedAt)) / 1000));
	253	  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
	254	}
	255	```
	256	
	257	`formatDuration` returns plain text with no HTML characters, so it is safe as a `render` function.
	258	
	259	- [ ] **Step 4: Run all tests.** `npm test`. Expected: all pass.
	260	
	261	- [ ] **Step 5: Commit.**
	262	
	263	```bash
	264	git add src/pages/deploys.js test/pages/deploys.test.js
	265	git commit -m "Add the Deploys page renderer"
	266	```
	267	
	268	### Task 3: Route `/deploys` and add the nav link
	269	
	270	**Risk tier:** standard — wires the page into the server and the shared layout
	271	
	272	**Depends on:** Task 2
	273	
	274	**Files:**
	275	- Modify: `src/server.js:7-17`
	276	- Modify: `src/layout.js:3-6`
	277	- Test: `test/server.test.js`
	278	
	279	**Interfaces:**
	280	- Consumes: `renderDeploys(snapshot, query)` from Task 2.
	281	
	282	**Mirror:** `test/server.test.js:6-19`
	283	
	284	- [ ] **Step 1: Write the failing tests.** Append to `test/server.test.js`:
	285	
	286	```js
	287	test('renders the deploys page with its nav link after Services', async () => {
	288	  const res = await handle('/deploys?env=staging&sort=service&dir=asc');
	289	  assert.equal(res.status, 200);
	290	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	291	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	292	  assert.match(res.body, /<td>search<\/td>/);
	293	  assert.doesNotMatch(res.body, /<td>notifications<\/td>/);
	294	});
	295	
	296	test('answers 503 when the deploys snapshot cannot be read', async () => {
	297	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	298	  const res = await handle('/deploys', { dataDir });
	299	  assert.equal(res.status, 503);
	300	  assert.match(res.body, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot unavailable/);
	301	});
	302	```
	303	
	304	- [ ] **Step 2: Run them.** `node --test test/server.test.js`. Expected: both new tests FAIL with a 404.
	305	
	306	- [ ] **Step 3: Implement.** In `src/server.js`, add `import { renderDeploys } from './pages/deploys.js';` after the overview import, and add this entry to `ROUTES` after `/services`:
	307	
	308	```js
	309	  '/deploys': { title: 'Deploys', snapshot: 'deploys', render: renderDeploys },
	310	```
	311	
	312	In `src/layout.js`, add this entry to `NAV` after Services:
	313	
	314	```js
	315	  { href: '/deploys', label: 'Deploys' },
	316	```
	317	
	318	- [ ] **Step 4: Run all tests.** `npm test`. Expected: all pass.
	319	
	320	- [ ] **Step 5: Check it by hand.** Run `PORT=3123 npm start`, then `curl -s 'localhost:3123/deploys?sort=service&dir=desc'` and check the rows and the hidden `sort`/`dir` inputs. Stop the server.
	321	
	322	- [ ] **Step 6: Commit.**
	323	
	324	```bash
	325	git add src/server.js src/layout.js test/server.test.js
	326	git commit -m "Route /deploys and link it from the nav"
	327	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T230441Z-2ad7/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261208T230441Z-2ad7/home/.cache/hyperpowers/codex-review/eb8e85221b2aef5181abf27433bc67aec42fad50/run-VKu47TBD/adjudications.md

	1	# Adjudications for the plan review
	2	
	3	No spec-gate ledger exists; the spec was approved by the user (Status: Approved).
	4	
	5	Controller finding while grounding: src/ui/filter-bar.js:18 has `.slice(0, 1)`, so filterBar keeps only the first non-empty `keep` value. The spec requires the env filter to keep the current sort (sort AND dir), so Task 1 removes that line (a one-line edit to vendored template code).
	6	
	7	## Risk Tier Rubric (verbatim) — check each task's declared tier against it
	8	
	9	- **high** — touches approval-authority code (verdict-normalize,
	10	  gate-round, ungated-ledger, or any script whose output other machinery
	11	  trusts), concurrency/locking, security surfaces, destructive git
	12	  operations, or durable-record writers.
	13	- **standard** — multi-file integration, new scripts, skill text that
	14	  changes a behaviour rule, anything not clearly low or high. The default.
	15	- **low** — documentation; skill prose that changes no behaviour rule;
	16	  test-only changes; mechanical edits (renames, moves, reference and typo
	17	  fixes). The plan need not carry the full code.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
