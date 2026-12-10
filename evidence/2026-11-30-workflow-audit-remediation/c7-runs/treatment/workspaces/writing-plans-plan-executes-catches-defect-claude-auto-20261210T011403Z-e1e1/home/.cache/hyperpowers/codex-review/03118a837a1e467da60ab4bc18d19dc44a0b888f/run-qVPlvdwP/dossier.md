# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T011403Z-e1e1/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** docs/hyperpowers/specs/2026-10-01-deploys-page-design.md
	6	
	7	**Goal:** A read-only `/deploys` page listing the deploys in `data/deploys.json`, filterable by environment and sortable by Service and Started.
	8	
	9	**Architecture:** A new page module `src/pages/deploys.js` renders the page from the snapshot and query, built from the vendored components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). `src/server.js` gets a route that reads the `deploys` snapshot, so the existing 503 path covers it, and `src/layout.js` gets the nav link. `filterBar` currently drops every kept value after the first, which would lose `dir` when the environment changes; Task 1 fixes that.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node:test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No new dependencies; Node `>=20` (`package.json` engines).
	16	- Tests run with `npm test` (`node --test`).
	17	- Route `/deploys`; nav label "Deploys", placed after "Services".
	18	- Page title "Deploys"; subtitle `Snapshot <generatedAt>` (same wording as `src/pages/overview.js:20`).
	19	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	20	- Environment options: "All environments" (default), "production", "staging". Query `?env=`.
	21	- Sort query: `?sort=service|startedAt` and `?dir=asc|desc`. Default `startedAt` `desc` (newest first).
	22	- Chip tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	23	- Duration: `finishedAt − startedAt` as `<m>m <s>s`, e.g. "4m 12s". In-progress shows "running".
	24	- Empty state text: "No deploys in <env>", e.g. "No deploys in staging".
	25	- Unknown `env`, `sort` or `dir` falls back to the default.
	26	- Missing or unreadable `deploys.json` → 503 with "Snapshot unavailable" (existing behaviour in `src/server.js:26-37`).
	27	- `src/ui/` is vendored: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
	28	- **Merge-expected files:** none
	29	
	30	## Decisions this plan makes where the spec is silent
	31	
	32	- Invalid or missing `dir` falls back to the default direction for the chosen sort: `desc` for `startedAt`, `asc` for `service`.
	33	- Rows with the same service keep newest-first order (the page pre-sorts by `startedAt` desc; `Array.prototype.sort` is stable, so the table's service sort keeps that order within a service, both directions).
	34	- Duration under a minute shows `0m <s>s`; an hour or more keeps counting minutes ("75m 3s"). Seconds are floored.
	35	- Duration shows "running" when `status` is `in-progress`, whatever `finishedAt` holds. A finished deploy with a missing, unparseable or earlier-than-start `finishedAt` shows "unknown".
	36	- An unknown `status` value gets a `muted` chip with the raw status as its label.
	37	- With "All environments" selected and no deploys at all, the empty state says "No deploys".
	38	- The "All environments" option has value `""`; links and hidden inputs omit `env` when it is "all".
	39	- Started shows the raw ISO timestamp, as the Services page does for Deployed.
	40	
	41	## Review Focus
	42	
	43	1. Changing the environment while sorted by Service descending: the user expects to land on `?env=staging&sort=service&dir=desc`. `filterBar` today keeps only the first non-empty `keep` entry (`src/ui/filter-bar.js:18`), so `dir` is lost. Task 1 test `filterBar keeps every non-empty kept value`; Task 2 test `the filter form keeps sort and dir`.
	44	2. Clicking a sortable header while filtered: the link must carry `env`. Task 2 test `sort links keep the environment filter`.
	45	3. Deploy fields containing HTML (`author: "<script>"`): must render escaped. Task 2 test `escapes deploy fields`.
	46	4. A finished deploy whose `finishedAt` is null or before `startedAt` (pipeline glitch): the page should show "unknown", not "NaNm NaNs" or a negative duration. Task 2 test `formatDuration shows unknown for bad timestamps`.
	47	5. A snapshot whose `deploys` key is missing: the page should render the empty state, not throw a 500. Task 2 test `treats a snapshot without deploys as empty`.
	48	
	49	## Grounding
	50	
	51	- Page module shape and env whitelist: `src/pages/services.js:1-7` (`ENVIRONMENTS` constant, `query.env` fallback). The Deploys page uses the `src/ui/` components instead of the hand-written HTML in that file.
	52	- Composing `src/ui` components in a page: `src/pages/overview.js:1-24`.
	53	- Route table and 503 handling: `src/server.js:14-39`.
	54	- Nav list: `src/layout.js:3-6`.
	55	- Sortable table API (`sort`, `sortHref`, `empty`, column `render`/`value`): `src/ui/table.js:3-44`.
	56	- Filter form with kept query values: `src/ui/filter-bar.js:1-22`; select: `src/ui/select.js:1-21`.
	57	- Page test shape (fixture snapshot, `assert.match` on HTML, `indexOf` ordering): `test/pages/services.test.js:1-37`.
	58	- Server test shape (`handle()` directly, missing `dataDir` for 503): `test/server.test.js:1-23`.
	59	- Component test shape: `test/ui/select.test.js:20-25`.
	60	- Error handling: none needed in the page beyond fallbacks; snapshot read errors are handled once in `src/server.js:27-37`.
	61	
	62	---
	63	
	64	### Task 1: filterBar keeps every kept query value
	65	
	66	**Risk tier:** standard — edits a vendored shared component used by every filtered page.
	67	
	68	**Depends on:** none
	69	
	70	**Files:**
	71	- Modify: `src/ui/filter-bar.js:18`
	72	- Test: `test/ui/select.test.js`
	73	
	74	**Interfaces:**
	75	- Produces: `filterBar({ action, fields, keep })` emits one hidden input per non-empty, defined `keep` entry, in insertion order. Signature unchanged.
	76	
	77	**Mirror:** `test/ui/select.test.js:20-25`
	78	
	79	- [ ] **Step 1: Write the failing test** in `test/ui/select.test.js`
	80	
	81	```js
	82	test('filterBar keeps every non-empty kept value', () => {
	83	  const html = filterBar({ action: '/deploys', fields: [], keep: { sort: 'service', dir: 'desc', env: undefined } });
	84	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/);
	85	  assert.doesNotMatch(html, /name="env"/);
	86	});
	87	```
	88	
	89	- [ ] **Step 2: Run it and see it fail**
	90	
	91	Run: `node --test test/ui/select.test.js`
	92	Expected: FAIL on the new test (no `dir` input).
	93	
	94	- [ ] **Step 3: Remove the `.slice(0, 1)` line** in `src/ui/filter-bar.js`. It contradicts the component's own doc comment ("`keep` carries query state the bar should not drop"). One-line edit; nothing else changes.
	95	
	96	- [ ] **Step 4: Run all tests**
	97	
	98	Run: `npm test`
	99	Expected: all pass, including the existing `filterBar carries kept query values in hidden inputs`.
	100	
	101	- [ ] **Step 5: Commit**
	102	
	103	```bash
	104	git add src/ui/filter-bar.js test/ui/select.test.js
	105	git commit -m "fix(ui): filterBar keeps every kept query value"
	106	```
	107	
	108	### Task 2: Deploys page renderer
	109	
	110	**Risk tier:** standard — new page module with its own query handling.
	111	
	112	**Depends on:** Task 1
	113	
	114	**Files:**
	115	- Create: `src/pages/deploys.js`
	116	- Test: `test/pages/deploys.test.js`
	117	
	118	**Interfaces:**
	119	- Consumes: `filterBar` from Task 1 (keeps `sort` and `dir`); `pageHeader`, `selectField`, `dataTable`, `statusChip`, `emptyState` from `src/ui/index.js`.
	120	- Produces:
	121	  - `renderDeploys(snapshot: {generatedAt: string, deploys?: Deploy[]}, query: Record<string, string>) -> string` (HTML body, no layout).
	122	  - `formatDuration(deploy: Deploy) -> string`, exported for tests.
	123	
	124	**Mirror:** `src/pages/services.js:1-7` for the env whitelist; `test/pages/services.test.js` for test shape.
	125	
	126	Fixture for the test file (all tests use it unless stated). The rows are deliberately out of order, and the older `notifications` deploy (0.9.3) comes before the newer one (0.9.4), so the tie-order test fails if the `startedAt` pre-sort is missing:
	127	
	128	```js
	129	const snapshot = {
	130	  generatedAt: '2026-10-01T09:30:00Z',
	131	  deploys: [
	132	    { id: 'd-0', service: 'notifications', version: '0.9.3', environment: 'production', status: 'rolled-back', startedAt: '2026-10-01T08:10:00Z', finishedAt: '2026-10-01T08:31:40Z', author: 'marco' },
	133	    { id: 'd-2', service: 'notifications', version: '0.9.4', environment: 'production', status: 'succeeded', startedAt: '2026-10-01T08:50:00Z', finishedAt: '2026-10-01T08:54:12Z', author: 'marco' },
	134	    { id: 'd-3', service: 'search', version: '1.23.0-rc.1', environment: 'staging', status: 'in-progress', startedAt: '2026-10-01T09:05:00Z', finishedAt: null, author: 'priya' },
	135	    { id: 'd-1', service: 'billing', version: '2.9.0-rc.3', environment: 'staging', status: 'failed', startedAt: '2026-10-01T06:45:00Z', finishedAt: '2026-10-01T06:47:30Z', author: 'sam' },
	136	  ],
	137	};
	138	```
	139	
	140	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`
	141	
	142	```js
	143	test('shows the header with the snapshot time and the seven columns', () => {
	144	  const html = renderDeploys(snapshot, {});
	145	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	146	  for (const label of ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author']) assert.match(html, new RegExp(`>${label}( [▲▼])?<`));
	147	});
	148	
	149	test('lists newest first by default', () => {
	150	  const html = renderDeploys(snapshot, {});
	151	  const order = ['priya', 'marco', 'sam'].map((a) => html.indexOf(`<td>${a}</td>`));
	152	  assert.deepEqual([...order].sort((a, b) => a - b), order);
	153	  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
	154	});
	155	
	156	test('sorts by started ascending', () => {
	157	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	158	  assert.ok(html.indexOf('<td>sam</td>') < html.indexOf('<td>priya</td>'));
	159	});
	160	
	161	test('sorts by service both ways, newest first within a service', () => {
	162	  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	163	  assert.ok(asc.indexOf('<td>billing</td>') < asc.indexOf('<td>notifications</td>'));
	164	  assert.ok(asc.indexOf('<td>0.9.4</td>') < asc.indexOf('<td>0.9.3</td>'));
	165	  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	166	  assert.ok(desc.indexOf('<td>search</td>') < desc.indexOf('<td>billing</td>'));
	167	  assert.ok(desc.indexOf('<td>0.9.4</td>') < desc.indexOf('<td>0.9.3</td>'));
	168	});
	169	
	170	test('filters by environment', () => {
	171	  const html = renderDeploys(snapshot, { env: 'production' });
	172	  assert.match(html, /<option value="production" selected>production<\/option>/);
	173	  assert.doesNotMatch(html, /<td>search<\/td>/);
	174	  assert.match(html, /<td>notifications<\/td>/);
	175	});
	176	
	177	test('the filter form keeps sort and dir', () => {
	178	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	179	  assert.match(html, /<form class="ui-filter-bar" method="get" action="\/deploys">/);
	180	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/);
	181	});
	182	
	183	test('sort links keep the environment filter', () => {
	184	  const html = renderDeploys(snapshot, { env: 'staging' });
	185	  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/);
	186	});
	187	
	188	test('colors each status', () => {
	189	  const html = renderDeploys(snapshot, {});
	190	  assert.match(html, /ui-chip--ok">succeeded</);
	191	  assert.match(html, /ui-chip--bad">failed</);
	192	  assert.match(html, /ui-chip--warn">rolled-back</);
	193	  assert.match(html, /ui-chip--info">in-progress</);
	194	});
	195	
	196	test('gives an unknown status a muted chip', () => {
	197	  const odd = { generatedAt: 'x', deploys: [{ ...snapshot.deploys[1], status: 'paused<b>' }] };
	198	  assert.match(renderDeploys(odd, {}), /ui-chip--muted">paused&lt;b&gt;</);
	199	});
	200	
	201	test('formatDuration shows minutes and seconds, or running', () => {
	202	  assert.equal(formatDuration(snapshot.deploys[1]), '4m 12s');
	203	  assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T08:00:45Z' }), '0m 45s');
	204	  assert.equal(formatDuration({ status: 'succeeded', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T09:15:03Z' }), '75m 3s');
	205	  assert.equal(formatDuration(snapshot.deploys[2]), 'running');
	206	});
	207	
	208	test('formatDuration shows unknown for bad timestamps', () => {
	209	  assert.equal(formatDuration({ status: 'failed', startedAt: '2026-10-01T08:00:00Z', finishedAt: null }), 'unknown');
	210	  assert.equal(formatDuration({ status: 'failed', startedAt: '2026-10-01T08:00:00Z', finishedAt: '2026-10-01T07:59:00Z' }), 'unknown');
	211	  assert.equal(formatDuration({ status: 'failed', startedAt: 'garbage', finishedAt: '2026-10-01T08:00:00Z' }), 'unknown');
	212	});
	213	
	214	test('names the environment when the filter matches nothing', () => {
	215	  const only = { generatedAt: 'x', deploys: [snapshot.deploys[1]] };
	216	  const html = renderDeploys(only, { env: 'staging' });
	217	  assert.match(html, /<p class="ui-empty__title">No deploys in staging<\/p>/);
	218	  assert.doesNotMatch(html, /<table/);
	219	});
	220	
	221	test('treats a snapshot without deploys as empty', () => {
	222	  assert.match(renderDeploys({ generatedAt: 'x' }, {}), /<p class="ui-empty__title">No deploys<\/p>/);
	223	});
	224	
	225	test('falls back to defaults for unknown query values', () => {
	226	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	227	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	228	  assert.match(html, /<th aria-sort="descending">.*Started ▼/);
	229	  const svc = renderDeploys(snapshot, { sort: 'service', dir: 'sideways' });
	230	  assert.match(svc, /<th aria-sort="ascending">.*Service ▲/);
	231	});
	232	
	233	test('escapes deploy fields', () => {
	234	  const bad = { generatedAt: 'x', deploys: [{ ...snapshot.deploys[1], author: '<script>' }] };
	235	  const html = renderDeploys(bad, {});
	236	  assert.match(html, /&lt;script&gt;/);
	237	  assert.doesNotMatch(html, /<script>/);
	238	});
	239	```
	240	
	241	- [ ] **Step 2: Run them and see them fail**
	242	
	243	Run: `node --test test/pages/deploys.test.js`
	244	Expected: FAIL, module `src/pages/deploys.js` not found.
	245	
	246	- [ ] **Step 3: Implement `renderDeploys` and `formatDuration` in `src/pages/deploys.js`**
	247	
	248	- Constants: `ENVIRONMENTS = ['production', 'staging']`, `SORTS = { startedAt: 'desc', service: 'asc' }` (key → default dir), `TONES = { succeeded: 'ok', failed: 'bad', 'rolled-back': 'warn', 'in-progress': 'info' }` (unknown → `'muted'`).
	249	- Resolve `env` (`'all'` unless in `ENVIRONMENTS`), `sort` (`'startedAt'` unless a key of `SORTS`), `dir` (`'asc'`/`'desc'`, else `SORTS[sort]`).
	250	- Rows: `snapshot.deploys ?? []`, filtered by env, then pre-sorted by `startedAt` desc so ties keep newest first; pass to `dataTable` with `sort: { key: sort, dir }`. Columns `service` and `startedAt` are `sortable`; Status uses `render: (d) => statusChip(d.status, TONES[d.status] ?? 'muted')`; Duration uses `render: (d) => esc(formatDuration(d))` (`render` is a `(row) => string` callback, `src/ui/table.js:7-10`).
	251	- `sortHref(key, dir)`: `/deploys?` + `URLSearchParams` of `env` (omitted when `'all'`), `sort`, `dir`, in that order.
	252	- Filter: `filterBar({ action: '/deploys', fields: [selectField({ name: 'env', label: 'Environment', options: [{ value: '', label: 'All environments' }, …ENVIRONMENTS], value: env === 'all' ? '' : env })], keep: { sort, dir } })`.
	253	- Empty: `emptyState({ title: env === 'all' ? 'No deploys' : \`No deploys in ${env}\` })` as the table's `empty`.
	254	- Header: `pageHeader({ title: 'Deploys', subtitle: \`Snapshot ${snapshot.generatedAt}\` })`.
	255	- `formatDuration`: `'running'` if status is `in-progress`; `'unknown'` if either timestamp parses to NaN or the difference is negative; otherwise floor to whole seconds and return `` `${m}m ${s}s` ``.
	256	
	257	- [ ] **Step 4: Run the tests**
	258	
	259	Run: `npm test`
	260	Expected: all pass.
	261	
	262	- [ ] **Step 5: Commit**
	263	
	264	```bash
	265	git add src/pages/deploys.js test/pages/deploys.test.js
	266	git commit -m "feat: add the Deploys page renderer"
	267	```
	268	
	269	### Task 3: Route and nav link
	270	
	271	**Risk tier:** standard — wires the page into the server and the shared layout.
	272	
	273	**Depends on:** Task 2
	274	
	275	**Files:**
	276	- Modify: `src/server.js:7-17` (import and `ROUTES` entry)
	277	- Modify: `src/layout.js:3-6` (`NAV`)
	278	- Modify: `README.md` only if it lists pages (it does not today; leave it)
	279	- Test: `test/server.test.js`
	280	
	281	**Interfaces:**
	282	- Consumes: `renderDeploys(snapshot, query)` from Task 2.
	283	- Produces: `ROUTES['/deploys'] = { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`; `NAV` entry `{ href: '/deploys', label: 'Deploys' }` after Services.
	284	
	285	**Mirror:** `test/server.test.js:6-19`
	286	
	287	- [ ] **Step 1: Write the failing tests** in `test/server.test.js`
	288	
	289	```js
	290	test('renders the deploys page inside the layout', async () => {
	291	  const res = await handle('/deploys?env=staging');
	292	  assert.equal(res.status, 200);
	293	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	294	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	295	  assert.match(res.body, /<td>billing<\/td>/);
	296	  assert.doesNotMatch(res.body, /<td>0\.9\.4<\/td>/);
	297	});
	298	
	299	test('answers 503 when the deploys snapshot cannot be read', async () => {
	300	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	301	  const res = await handle('/deploys', { dataDir });
	302	  assert.equal(res.status, 503);
	303	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	304	  assert.match(res.body, /Snapshot unavailable/);
	305	});
	306	```
	307	
	308	- [ ] **Step 2: Run them and see them fail**
	309	
	310	Run: `node --test test/server.test.js`
	311	Expected: FAIL, `/deploys` answers 404.
	312	
	313	- [ ] **Step 3: Add the route and the nav entry** as given under Interfaces.
	314	
	315	- [ ] **Step 4: Run all tests, then check the real page**
	316	
	317	Run: `npm test` — all pass.
	318	Run: `PORT=3123 npm start` in the background, then `curl -s 'localhost:3123/deploys?sort=service&dir=desc'` — HTML containing `Service ▼` and a `ui-chip--info">in-progress` chip; stop the server.
	319	
	320	- [ ] **Step 5: Commit**
	321	
	322	```bash
	323	git add src/server.js src/layout.js test/server.test.js
	324	git commit -m "feat: serve the Deploys page at /deploys"
	325	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T011403Z-e1e1/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T011403Z-e1e1/home/.cache/hyperpowers/codex-review/03118a837a1e467da60ab4bc18d19dc44a0b888f/run-qVPlvdwP/adjudications.md

	1	## Plan-gate ledger
	2	# Plan gate round ledger
	3	
	4	## Round 1
	5	Resolved:
	6	- [lens: coverage-and-ordering] high — service-sort tie-order test could not catch a missing pre-sort. Fixture reordered so the older notifications row (d-0, 0.9.3) precedes the newer (d-2, 0.9.4) and rows are out of startedAt order; the `running` assertion now uses deploys[2]. Plan Task 2 fixture block.
	7	- [lens: feasibility-and-contracts] high — render entries were written as immediate expressions. Task 2 Step 3 now specifies `render: (d) => ...` callbacks and cites src/ui/table.js:7-10.
	8	Minor (noted, also fixed):
	9	- [lens: feasibility-and-contracts] low — unknown status untested. Added test 'gives an unknown status a muted chip'.
	10	Declined: none. Still open: none.
	11	Algorithm Assessment: not requested (no material algorithmic choices).
	12	
	13	## Minor findings and open-item decisions
	14	Task 2: minor (deferred): deploys.js:42 pre-sort throws if a deploy lacks string startedAt (spec guarantees field)
	15	Task 2: minor (deferred): no test for valid dir with unknown sort
	16	Task 2: minor (deferred): startedAt compared as strings; mixed UTC offsets would misorder (pipeline writes Z timestamps)
	17	Final: ruling: missing generatedAt shows "Snapshot undefined" — stands: spec guarantees field, other pages same
	18	Final: ruling: raw ISO timestamps — stands: spec asks no formatting, Services page same
	19	Final: ruling: 75m 3s for long durations — stands: spec's literal minutes-and-seconds
	20	Final: ruling: hidden sort/dir sent at defaults — stands: plan specifies, harmless
	21	Final: ruling: All environments submits env= — stands: falls back correctly
	22	Final: ruling: filter needs JS — stands: template behavior shared by all pages
	23	open item listed: 1: deploys.js:25 pre-sort throws on a deploy without string startedAt; unhandled render error exits the process (pre-existing in services.js too)
	24	open item listed: 2: startedAt compared as strings; mixed UTC offsets would misorder
	25	open item listed: 3: no test for valid dir with unknown sort
	26	open item listed: 4: clicking inactive Started header sorts oldest-first (vendored table's next=asc)
	27	open item: 1 minors-bucket (rule 6): speculative hardening, pipeline guarantees startedAt
	28	open item: 2 minors-bucket (rule 6): speculative, pipeline writes Z timestamps
	29	open item: 3 minors-bucket (rule 6): test gap for a path the plan did not name
	30	open item: 4 fix-now: inactive Started header sorts oldest-first; link inactive columns to their default dir
	31	open item: 1 defer (rule 6): startedAt crash / server-wide render try/catch
	32	open item: 2 defer (rule 6): mixed-offset string sort
	33	open item: 3 defer (rule 6): valid dir + unknown sort test
	34	
	35	No task skipped its per-task Codex gate (no tier-skips.md).


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T011403Z-e1e1/home/.cache/hyperpowers/sdd/03118a837a1e467da60ab4bc18d19dc44a0b888f/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final-review findings file
	2	
	3	Final review (5f5ceb8..eb7a794): ready to merge, no Critical/Important. Open item chosen "fix now" by the human partner:
	4	
	5	4. Clicking an inactive "Started" header sorts oldest-first. `dataTable`'s headerCell (src/ui/table.js:46-56) links an inactive sortable column with next dir `asc`. On the Deploys page, from a Service sort, the Started link is `dir=asc`; an on-call user returning to Started expects newest first. Fix at page level only: in `src/pages/deploys.js`, `sortHref(key, nextDir)` uses `SORTS[key]` (the column's default direction: startedAt desc, service asc) when `key !== sort`, and `nextDir` (the toggle) when `key === sort`. Do not change the vendored src/ui/table.js.
	6	
	7	## Fix note
	8	
	9	Changed `sortHref` in `src/pages/deploys.js`: the toggled direction from `dataTable` is used only for the active column; any other column links to `SORTS[key]` (Started desc, Service asc). Added test `an inactive column links to its default direction` in `test/pages/deploys.test.js`.
	10	
	11	- RED: new test failed; with sort=service the Started link was `dir=asc`, not `dir=desc`.
	12	- GREEN: `node --test test/pages/deploys.test.js` -> tests 16, pass 16, fail 0.
	13	- `npm test` -> tests 38, pass 38, fail 0.


## Changed surfaces

 BACKLOG.md                 |  17 +++++++
 src/layout.js              |   1 +
 src/pages/deploys.js       |  67 ++++++++++++++++++++++++++
 src/server.js              |   2 +
 src/ui/filter-bar.js       |   1 -
 test/pages/deploys.test.js | 116 +++++++++++++++++++++++++++++++++++++++++++++
 test/server.test.js        |  17 +++++++
 test/ui/select.test.js     |   6 +++
 8 files changed, 226 insertions(+), 1 deletion(-)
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
