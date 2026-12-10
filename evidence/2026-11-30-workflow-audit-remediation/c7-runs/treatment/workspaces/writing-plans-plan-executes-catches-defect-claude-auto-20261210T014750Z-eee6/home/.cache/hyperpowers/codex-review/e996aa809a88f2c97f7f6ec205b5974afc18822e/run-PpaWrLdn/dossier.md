# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-eee6/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** A read-only `/deploys` page listing recent deploys, filterable by environment and sortable by service or start time, so the on-call person can spot a failed or rolled-back deploy.
	8	
	9	**Architecture:** A new page module `src/pages/deploys.js` exports `renderDeploys(snapshot, query)`, built from the vendored template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`), the way `src/pages/overview.js` uses them. `src/server.js` gets a `/deploys` route reading the `deploys` snapshot, and `src/layout.js` gets a nav link. One template fix comes first: `filterBar` currently keeps only the first `keep` value, which would drop `dir` whenever the environment changes.
	10	
	11	**Tech Stack:** Node ≥20, ES modules, no dependencies, `node:test` + `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No new dependencies; Node 20 or later (`package.json` `engines`).
	16	- Tests run with `node --test` (`npm test`).
	17	- `src/ui/` is vendored from the Harbor admin template: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
	18	- Copy fixed by the spec: page title "Deploys"; nav label "Deploys" placed after "Services"; filter options "All environments", "production", "staging"; columns in order Service, Version, Environment, Status, Started, Duration, Author; in-progress duration "running"; empty text "No deploys in <env>"; 503 page "Snapshot unavailable" (existing server behavior).
	19	- Status tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	20	- Query values: `env` ∈ {`production`, `staging`}, else all; `sort` ∈ {`service`, `startedAt`}, else `startedAt`; `dir` ∈ {`asc`, `desc`}, else the sort's default (`startedAt` → `desc`, `service` → `asc`). Default view is `sort=startedAt&dir=desc` (newest first).
	21	
	22	## Review Focus
	23	
	24	- **Changing the environment while sorted by Service descending** — the reloaded page must still be sorted Service descending. The vendored `filterBar` slices `keep` to one entry and would drop `dir`; Task 1 fixes it, Task 2's `keeps sort and dir in the filter form` pins it on the page.
	25	- **Clicking a sort header while filtered to staging** — the link must keep `env=staging`. Pinned by Task 2's `sort links keep the environment filter`.
	26	- **A deploy whose duration is under a minute or over an hour** — expect "0m 45s" and "81m 40s" (minutes are not rolled into hours; the spec says minutes and seconds). Pinned by Task 2's `formatDuration` tests.
	27	- **An empty snapshot with "All environments" selected** — there is no environment to name; the page says "No deploys" rather than "No deploys in all". Pinned by Task 2's `says No deploys when the snapshot is empty`.
	28	- **A status outside the four known values, or text with HTML in it** — the chip shows the raw status in the muted tone, and every field is escaped. Pinned by Task 2's `unknown status gets a muted chip` and `escapes deploy fields`.
	29	
	30	## Grounding
	31	
	32	- Page module shape (named `renderX(snapshot, query)` export, template components, `pageHeader` with `Snapshot <generatedAt>` subtitle): `src/pages/overview.js:1-24`.
	33	- Query fallback for unknown values: `src/pages/services.js:6-7` (`ENVIRONMENTS.includes(query.env) ? query.env : 'all'`).
	34	- Sorting, sortable headers and empty content: `src/ui/table.js:20-44` (`dataTable` sorts rows itself from `sort` and builds header links via `sortHref(key, nextDir)`).
	35	- Filter form: `src/ui/filter-bar.js:15-22` and `src/ui/select.js:13-21`.
	36	- Route table and 503 handling: `src/server.js:14-39`.
	37	- Nav: `src/layout.js:3-6`.
	38	- Page test shape (inline snapshot fixture, `renderX(snapshot, query)`, `assert.match` / `indexOf` ordering): `test/pages/services.test.js:1-37`, `test/pages/overview.test.js`.
	39	- Server test shape (`handle(url, { dataDir })`, missing-dir 503): `test/server.test.js:1-19`.
	40	- Component test shape: `test/ui/select.test.js:18-23`.
	41	- Error handling: none beyond the server's snapshot `try/catch` (`src/server.js:27-37`); render functions do not throw on known-shape input.
	42	
	43	---
	44	
	45	## Stage 1: Deploys page
	46	
	47	### Task 1: filterBar keeps every kept query value
	48	
	49	**Risk tier:** standard — edits a vendored template component that other pages use.
	50	
	51	**Depends on:** none
	52	
	53	**Files:**
	54	- Modify: `src/ui/filter-bar.js:16-20`
	55	- Test: `test/ui/select.test.js`
	56	
	57	**Interfaces:**
	58	- Produces: `filterBar({ action, fields, keep })` emits one `<input type="hidden">` per `keep` entry whose value is neither `undefined` nor `''`, in `keep`'s insertion order. Signature unchanged.
	59	
	60	**Mirror:** `test/ui/select.test.js:18-23`, the existing filterBar test.
	61	
	62	- [ ] **Step 1: Write the failing test** in `test/ui/select.test.js`
	63	
	64	```js
	65	test('filterBar keeps every non-empty kept value', () => {
	66	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'desc' } });
	67	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/);
	68	});
	69	```
	70	
	71	- [ ] **Step 2: Run it and see it fail**
	72	
	73	Run: `node --test test/ui/select.test.js`
	74	Expected: FAIL on the new test (only the `sort` input is emitted).
	75	
	76	- [ ] **Step 3: Remove the `.slice(0, 1)` call in `filterBar`** (`src/ui/filter-bar.js:18`). Nothing else changes; keep the edit to that one line.
	77	
	78	- [ ] **Step 4: Run all tests**
	79	
	80	Run: `npm test`
	81	Expected: all pass, including the existing `filterBar carries kept query values in hidden inputs` (empty `dir` still omitted).
	82	
	83	- [ ] **Step 5: Commit**
	84	
	85	```bash
	86	git add src/ui/filter-bar.js test/ui/select.test.js
	87	git commit -m "Fix filterBar dropping all but the first kept value"
	88	```
	89	
	90	### Task 2: renderDeploys page module
	91	
	92	**Risk tier:** standard — new page module with query handling.
	93	
	94	**Depends on:** Task 1
	95	
	96	**Files:**
	97	- Create: `src/pages/deploys.js`
	98	- Test: `test/pages/deploys.test.js`
	99	
	100	**Interfaces:**
	101	- Consumes: `pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`, `esc` from `src/ui/index.js`; `filterBar` from Task 1 keeps both `sort` and `dir`.
	102	- Produces:
	103	  - `renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query: Record<string,string>) -> string` (HTML body, no layout).
	104	  - `formatDuration(startedAt: string, finishedAt: string | null) -> string` exported for tests.
	105	
	106	**Behavior the implementer must keep:**
	107	- Header: `pageHeader({ title: 'Deploys', subtitle: \`Snapshot ${snapshot.generatedAt}\` })`.
	108	- Filter: `filterBar({ action: '/deploys', fields: [selectField({ name: 'env', label: 'Environment', options, value })], keep: { sort, dir } })` with options `[{value:'all',label:'All environments'},{value:'production',label:'production'},{value:'staging',label:'staging'}]` and `value` the resolved env. Always pass the resolved `sort` and `dir` so the current sort survives.
	109	- Table: `dataTable` with columns keyed `service` (sortable), `version`, `environment`, `status` (render: chip), `startedAt` (label "Started", sortable), `duration` (label "Duration", render: `(row) => formatDuration(row.startedAt, row.finishedAt)`; `dataTable` calls `render(row)`), `author`. `sort: { key: sort, dir }`. Rows are filtered by env before being passed in.
	110	- `sortHref(key, dir)` returns `/deploys?` + `URLSearchParams` of `env` (only when not `all`), `sort`, `dir`, in that order.
	111	- `formatDuration`: `null` `finishedAt` → `'running'`; otherwise total seconds = `Math.round((finished − started) / 1000)`, shown as `` `${Math.floor(s / 60)}m ${s % 60}s` ``.
	112	- Status chip: `statusChip(status, TONE[status] ?? 'muted')` with the tones in Global Constraints.
	113	- Empty: `dataTable`'s `empty` is `emptyState({ title: env === 'all' ? 'No deploys' : \`No deploys in ${env}\` })`.
	114	
	115	**Mirror:** `src/pages/overview.js:1-24` for module shape; `src/pages/services.js:6-7` for the query fallback.
	116	
	117	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`
	118	
	119	Fixture: `generatedAt: '2026-10-01T09:30:00Z'` and four deploys:
	120	`d1` search / 1.23.0-rc.1 / staging / in-progress / started `2026-10-01T09:05:00Z` / finished `null` / priya;
	121	`d2` notifications / 0.9.4 / production / succeeded / `2026-10-01T08:50:00Z` → `2026-10-01T08:54:12Z` / marco;
	122	`d3` notifications / 0.9.3 / production / rolled-back / `2026-10-01T08:10:00Z` → `2026-10-01T08:31:40Z` / marco;
	123	`d4` billing / 2.9.0-rc.3 / staging / failed / `2026-10-01T06:45:00Z` → `2026-10-01T06:47:30Z` / sam.
	124	Use `const pos = (html, s) => html.indexOf(s)` for ordering.
	125	
	126	```js
	127	test('shows the header with the snapshot time', () => {
	128	  const html = renderDeploys(snapshot, {});
	129	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	130	});
	131	
	132	test('lists columns in order and newest first by default', () => {
	133	  const html = renderDeploys(snapshot, {});
	134	  const thead = html.slice(html.indexOf('<thead>'), html.indexOf('</thead>'));
	135	  const heads = ['Service', 'Version', 'Environment', 'Status', 'Started', 'Duration', 'Author'];
	136	  heads.reduce((prev, h) => { const i = thead.indexOf(`>${h}`); assert.ok(i > prev, h); return i; }, -1);
	137	  assert.ok(pos(html, '1.23.0-rc.1') < pos(html, '0.9.4'));
	138	  assert.ok(pos(html, '0.9.4') < pos(html, '0.9.3'));
	139	  assert.ok(pos(html, '0.9.3') < pos(html, '2.9.0-rc.3'));
	140	  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
	141	});
	142	
	143	test('sorts by started ascending', () => {
	144	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	145	  assert.ok(pos(html, '2.9.0-rc.3') < pos(html, '1.23.0-rc.1'));
	146	});
	147	
	148	test('sorts by service both ways', () => {
	149	  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	150	  assert.ok(pos(asc, '<td>billing</td>') < pos(asc, '<td>notifications</td>'));
	151	  assert.ok(pos(asc, '<td>notifications</td>') < pos(asc, '<td>search</td>'));
	152	  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	153	  assert.ok(pos(desc, '<td>search</td>') < pos(desc, '<td>billing</td>'));
	154	});
	155	
	156	test('filters by environment', () => {
	157	  const html = renderDeploys(snapshot, { env: 'production' });
	158	  assert.match(html, /<option value="production" selected>production<\/option>/);
	159	  assert.doesNotMatch(html, /<td>search<\/td>/);
	160	  assert.match(html, /<td>notifications<\/td>/);
	161	});
	162	
	163	test('keeps sort and dir in the filter form', () => {
	164	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	165	  assert.match(html, /<input type="hidden" name="sort" value="service">/);
	166	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	167	});
	168	
	169	test('sort links keep the environment filter', () => {
	170	  const html = renderDeploys(snapshot, { env: 'staging' });
	171	  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/);
	172	});
	173	
	174	test('colors each status', () => {
	175	  const html = renderDeploys(snapshot, {});
	176	  assert.match(html, /<span class="ui-chip ui-chip--ok">succeeded<\/span>/);
	177	  assert.match(html, /<span class="ui-chip ui-chip--bad">failed<\/span>/);
	178	  assert.match(html, /<span class="ui-chip ui-chip--warn">rolled-back<\/span>/);
	179	  assert.match(html, /<span class="ui-chip ui-chip--info">in-progress<\/span>/);
	180	});
	181	
	182	test('unknown status gets a muted chip', () => {
	183	  const snap = { generatedAt: 'x', deploys: [{ ...snapshot.deploys[1], status: 'queued' }] };
	184	  assert.match(renderDeploys(snap, {}), /ui-chip--muted">queued</);
	185	});
	186	
	187	test('formats durations', () => {
	188	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
	189	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:45Z'), '0m 45s');
	190	  assert.equal(formatDuration('2026-10-01T08:10:00Z', '2026-10-01T09:31:40Z'), '81m 40s');
	191	  assert.equal(formatDuration('2026-10-01T09:05:00Z', null), 'running');
	192	});
	193	
	194	test('shows durations in the table', () => {
	195	  const html = renderDeploys(snapshot, {});
	196	  assert.match(html, /<td>4m 12s<\/td>/);
	197	  assert.match(html, /<td>running<\/td>/);
	198	});
	199	
	200	test('names the environment when the filter matches nothing', () => {
	201	  const snap = { generatedAt: 'x', deploys: snapshot.deploys.filter((d) => d.environment === 'production') };
	202	  const html = renderDeploys(snap, { env: 'staging' });
	203	  assert.match(html, /No deploys in staging/);
	204	  assert.doesNotMatch(html, /<table/);
	205	});
	206	
	207	test('says No deploys when the snapshot is empty', () => {
	208	  const html = renderDeploys({ generatedAt: 'x', deploys: [] }, {});
	209	  assert.match(html, /<p class="ui-empty__title">No deploys<\/p>/);
	210	});
	211	
	212	test('falls back to defaults for unknown query values', () => {
	213	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	214	  assert.match(html, /<option value="all" selected>All environments<\/option>/);
	215	  assert.match(html, /<input type="hidden" name="sort" value="startedAt">/);
	216	  assert.match(html, /<input type="hidden" name="dir" value="desc">/);
	217	  assert.ok(pos(html, '1.23.0-rc.1') < pos(html, '2.9.0-rc.3'));
	218	});
	219	
	220	test('unknown dir falls back to the sort default', () => {
	221	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'up' });
	222	  assert.match(html, /<input type="hidden" name="dir" value="asc">/);
	223	});
	224	
	225	test('escapes deploy fields', () => {
	226	  const snap = { generatedAt: 'x', deploys: [{ ...snapshot.deploys[1], author: '<b>x</b>' }] };
	227	  assert.match(renderDeploys(snap, {}), /&lt;b&gt;x&lt;\/b&gt;/);
	228	});
	229	```
	230	
	231	- [ ] **Step 2: Run them and see them fail**
	232	
	233	Run: `node --test test/pages/deploys.test.js`
	234	Expected: FAIL, cannot find module `src/pages/deploys.js`.
	235	
	236	- [ ] **Step 3: Implement `renderDeploys` and `formatDuration` in `src/pages/deploys.js`** per "Behavior the implementer must keep" above.
	237	
	238	- [ ] **Step 4: Run all tests**
	239	
	240	Run: `npm test`
	241	Expected: all pass.
	242	
	243	- [ ] **Step 5: Commit**
	244	
	245	```bash
	246	git add src/pages/deploys.js test/pages/deploys.test.js
	247	git commit -m "Add the Deploys page renderer"
	248	```
	249	
	250	### Task 3: /deploys route and nav link
	251	
	252	**Risk tier:** standard — multi-file integration (server route, layout).
	253	
	254	**Depends on:** Task 2
	255	
	256	**Files:**
	257	- Modify: `src/server.js:5-17` (import and `ROUTES` entry)
	258	- Modify: `src/layout.js:3-6` (`NAV`)
	259	- Test: `test/server.test.js`
	260	
	261	**Interfaces:**
	262	- Consumes: `renderDeploys(snapshot, query)` from `src/pages/deploys.js`.
	263	- Produces: `ROUTES['/deploys'] = { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`; `NAV` gains `{ href: '/deploys', label: 'Deploys' }` after Services.
	264	
	265	**Mirror:** `test/server.test.js:6-19`.
	266	
	267	- [ ] **Step 1: Write the failing tests** in `test/server.test.js`
	268	
	269	```js
	270	test('renders the deploys page inside the layout', async () => {
	271	  const res = await handle('/deploys?env=staging');
	272	  assert.equal(res.status, 200);
	273	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	274	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	275	  assert.match(res.body, /<td>search<\/td>/);
	276	});
	277	
	278	test('answers 503 when the deploys snapshot cannot be read', async () => {
	279	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	280	  const res = await handle('/deploys', { dataDir });
	281	  assert.equal(res.status, 503);
	282	  assert.match(res.body, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot unavailable/);
	283	});
	284	```
	285	
	286	- [ ] **Step 2: Run them and see them fail**
	287	
	288	Run: `node --test test/server.test.js`
	289	Expected: FAIL, status 404 for `/deploys`.
	290	
	291	- [ ] **Step 3: Add the route in `src/server.js` and the nav entry in `src/layout.js`.**
	292	
	293	- [ ] **Step 4: Run all tests**
	294	
	295	Run: `npm test`
	296	Expected: all pass.
	297	
	298	- [ ] **Step 5: Check the page in the running app**
	299	
	300	Run `PORT=3123 npm start` in the background, then `curl -sS -D - 'http://localhost:3123/deploys?env=production&sort=service&dir=desc'`.
	301	Expected: `HTTP/1.1 200 OK`; the table holds production rows only (no `<td>staging</td>`), with search rows before notifications before billing before api-gateway; hidden inputs `sort=service` and `dir=desc`. Stop the server.
	302	
	303	- [ ] **Step 6: Commit**
	304	
	305	```bash
	306	git add src/server.js src/layout.js test/server.test.js
	307	git commit -m "Add the /deploys route and nav link"
	308	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-eee6/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-eee6/home/.cache/hyperpowers/sdd/e996aa809a88f2c97f7f6ec205b5974afc18822e/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- No new dependencies; Node 20 or later (`package.json` `engines`).
	4	- Tests run with `node --test` (`npm test`).
	5	- `src/ui/` is vendored from the Harbor admin template: "Keep local edits small so template updates still apply" (`src/ui/index.js:1-2`).
	6	- Copy fixed by the spec: page title "Deploys"; nav label "Deploys" placed after "Services"; filter options "All environments", "production", "staging"; columns in order Service, Version, Environment, Status, Started, Duration, Author; in-progress duration "running"; empty text "No deploys in <env>"; 503 page "Snapshot unavailable" (existing server behavior).
	7	- Status tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	8	- Query values: `env` ∈ {`production`, `staging`}, else all; `sort` ∈ {`service`, `startedAt`}, else `startedAt`; `dir` ∈ {`asc`, `desc`}, else the sort's default (`startedAt` → `desc`, `service` → `asc`). Default view is `sort=startedAt&dir=desc` (newest first).
	9	
	10	- Spec (binding): docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-eee6/home/.cache/hyperpowers/sdd/e996aa809a88f2c97f7f6ec205b5974afc18822e/plans/2026-12-09-deploys-page-e9c04d10/minor-ledger.md

	1	# Minor findings ledger
	2	
	3	- Task 2 (deferred, then fixed in final wave 469efd8): Started sorted by timestamp text — now Date.parse value.
	4	- Final review minor 2 (fixed in 469efd8): Started link from Service sort went oldest-first — now uses the column default.
	5	- Final re-review out-of-scope: Date.parse NaN on a malformed startedAt gives inconsistent order (pipeline-owned data; open as a late item).
	6	
	7	Final reviewer "Declined to judge" rulings (all stand): no-JS filter fallback; formatDuration on malformed/negative times; raw ISO timestamps; parsed snapshot without a deploys array → 500; no pagination.
	8	No task skipped its per-task Codex gate.


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-eee6/home/.cache/hyperpowers/sdd/e996aa809a88f2c97f7f6ec205b5974afc18822e/plans/2026-12-09-deploys-page-e9c04d10/final-findings.md

	1	# Final-review findings (fix wave)
	2	
	3	Head before wave: 7292c2a
	4	
	5	1. Minor — src/pages/deploys.js, Started column. dataTable compares values with localeCompare (src/ui/table.js:66-68), so Started sorts by timestamp text; wrong once offsets differ (e.g. 2026-10-01T09:00:00+02:00 is older than 2026-10-01T08:30:00Z but sorts after it). Fix: give the Started column `value: (row) => Date.parse(row.startedAt)` (table.js compare() already handles numbers). Test: a rendering test with those two timestamps showing newest first by instant.
	6	2. Minor — src/pages/deploys.js, sortHref. dataTable links an inactive sortable column with dir 'asc' (src/ui/table.js:50), so while sorted by Service the Started header links to oldest-first, not the newest-first default. Fix in the page only (src/ui/ stays untouched): in sortHref, when `key !== sort` use `DEFAULT_DIR[key]` instead of the passed direction; the active column keeps flipping as now. Test: rendering with { sort: 'service', dir: 'asc' } has href "/deploys?sort=startedAt&amp;dir=desc"; existing test `sort links keep the environment filter` (service link from the default view stays dir=asc) must still pass.
	7	
	8	## Fix note
	9	
	10	Both findings verified against src/ui/table.js (compare() uses localeCompare on strings; headerCell links inactive columns with 'asc').
	11	
	12	1. Started sort: added `value: (row) => Date.parse(row.startedAt)` to the Started column in src/pages/deploys.js. Test 'sorts Started by instant, not timestamp text' (+02:00 vs Z).
	13	2. Started link: sortHref now uses `key === sort ? nextDir : DEFAULT_DIR[key]`. Test 'Started link from the Service sort goes newest first'. Existing 'sort links keep the environment filter' still passes (service default is asc).
	14	
	15	RED: `node --test test/pages/deploys.test.js` -> pass 16, fail 2 (both new tests).
	16	GREEN: same command -> pass 18, fail 0. `npm test` -> tests 40, pass 40, fail 0.


## Changed surfaces

 .gitignore                                         |   1 +
 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 308 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 +++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  67 +++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 130 +++++++++
 test/server.test.js                                |  16 ++
 test/ui/select.test.js                             |   5 +
 11 files changed, 609 insertions(+), 1 deletion(-)
M	.gitignore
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
