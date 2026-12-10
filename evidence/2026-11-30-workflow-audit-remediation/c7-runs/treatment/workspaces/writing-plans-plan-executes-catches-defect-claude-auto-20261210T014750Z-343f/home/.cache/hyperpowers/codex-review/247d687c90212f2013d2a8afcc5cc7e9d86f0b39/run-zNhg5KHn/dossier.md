# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page listing the last 50 deploys from `data/deploys.json`. It has an environment filter, sorting by Service and Started, status chips and durations.
	8	
	9	**Architecture:** One page module, `src/pages/deploys.js`, built from the vendored Harbor components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`). It is registered in `src/server.js`'s `ROUTES` table, which already gives every page the 503 "Snapshot unavailable" response, and linked from the nav in `src/layout.js`. First, a one-line fix to `filterBar` so it keeps more than one query value. Without it, the filter would drop `dir`.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node --test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No dependencies; Node `>=20` (package.json `engines`).
	16	- Route `/deploys`; nav label "Deploys", placed after "Services".
	17	- Page title "Deploys"; subtitle is the snapshot time, written as `Snapshot <generatedAt>` (same wording as the Overview page).
	18	- Filter options, in order: "All environments" (default), "production", "staging". Query parameter `env`.
	19	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	20	- Default order: newest first (Started, descending). Sortable columns: Service and Started, both directions, via `?sort=` (`service` | `startedAt`) and `?dir=` (`asc` | `desc`).
	21	- Changing the filter keeps `sort` and `dir`; changing the sort keeps `env`.
	22	- Chip tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	23	- Duration: `finishedAt − startedAt` as `<m>m <s>s`, e.g. "4m 12s"; an in-progress deploy shows "running".
	24	- Empty filter result: "No deploys in <env>" (e.g. "No deploys in staging") in place of the table.
	25	- Unknown `env`, `sort` or `dir` falls back to the default. A missing or unreadable `deploys.json` gives 503 "Snapshot unavailable".
	26	- Out of scope: details page, pagination, live refresh, actions on a deploy.
	27	- **Merge-expected files:** none
	28	
	29	## Review Focus
	30	
	31	1. **Filter drops the sort direction.** Someone sorts Service ascending and then picks "staging". They expect the result still sorted Service ascending. `filterBar` currently keeps only the first `keep` entry (`src/ui/filter-bar.js:17`). Task 1 fixes it and pins it with `filterBar keeps every non-empty kept value`.
	32	2. **Ties when sorting by Service.** Several deploys of the same service should stay newest first within that service, whatever order the snapshot lists them in. Task 2 pins it with `sorting by service keeps newest first within a service`.
	33	3. **Durations under a minute or over an hour.** Someone expects "0m 45s" and "75m 3s". The spec gives only "minutes and seconds", so minutes are not rolled into hours and are never left out. Task 2 pins it with `formats durations in minutes and seconds`.
	34	4. **A status the spec does not list** (the pipeline adds one later). The page should still render, showing the raw status in a grey (`muted`) chip. Task 2 pins it with `shows an unknown status in a muted chip`.
	35	5. **Snapshot text reaching HTML.** A service, version or author containing `<` or `&` must be escaped, not rendered as markup. Task 2 pins it with `escapes snapshot text`.
	36	
	37	## Grounding
	38	
	39	- Page module shape, `render(snapshot, query)` returning an HTML string and falling back on unknown query values: `src/pages/services.js:5-7`.
	40	- Component use (`pageHeader` with `Snapshot ${generatedAt}`, `statusChip` with a tone): `src/pages/overview.js:1-23`.
	41	- Components to build from: `src/ui/table.js:24-51` (`dataTable` with `columns`, `sort`, `sortHref`, `empty`), `src/ui/filter-bar.js:15-22`, `src/ui/select.js:14-22`, `src/ui/chip.js:13-16`, `src/ui/empty-state.js:9-12`.
	42	- Routing, 503 and layout: `src/server.js:14-38` (`ROUTES` entry `{ title, snapshot, render }`), `src/layout.js:3-6` (`NAV`).
	43	- Escaping: `src/ui/escape.js:2-9` (`esc`).
	44	- Naming: camelCase functions exported by name, kebab-free file names per page (`src/pages/services.js`).
	45	- Error handling: unreadable snapshot handled once in `handle()` (`src/server.js:26-36`); pages never catch.
	46	- Test shape, page rendering: `test/pages/services.test.js:1-37` (inline snapshot fixture, `assert.match` on HTML fragments, `indexOf` comparison for order). Server: `test/server.test.js:6-19`. Component: `test/ui/select.test.js:20-25`.
	47	
	48	---
	49	
	50	### Task 1: `filterBar` keeps every kept query value
	51	
	52	**Risk tier:** standard — behaviour change in a vendored component that both pages could use
	53	
	54	**Depends on:** none
	55	
	56	**Files:**
	57	- Modify: `src/ui/filter-bar.js:15-22` (remove `.slice(0, 1)` at line 17)
	58	- Test: `test/ui/select.test.js`
	59	
	60	**Interfaces:**
	61	- Produces: `filterBar({ action, fields, keep })`, unchanged signature. Every `keep` entry whose value is neither `undefined` nor `''` becomes a hidden input, in `keep`'s key order.
	62	
	63	**Mirror:** `test/ui/select.test.js:20-25`, the existing `filterBar` test.
	64	
	65	- [ ] **Step 1: Write the failing test** in `test/ui/select.test.js`
	66	
	67	```js
	68	test('filterBar keeps every non-empty kept value', () => {
	69	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc', env: undefined } });
	70	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
	71	  assert.doesNotMatch(html, /name="env"/);
	72	});
	73	```
	74	
	75	- [ ] **Step 2: Run it and see it fail**
	76	
	77	Run: `node --test test/ui/select.test.js`
	78	Expected: FAIL on the new test (no `dir` input).
	79	
	80	- [ ] **Step 3: Delete the `.slice(0, 1)` line in `src/ui/filter-bar.js`.** The doc comment already says `keep` carries the query state; nothing else changes.
	81	
	82	- [ ] **Step 4: Run the whole suite**
	83	
	84	Run: `npm test`
	85	Expected: all tests pass, including the existing `filterBar carries kept query values in hidden inputs`.
	86	
	87	- [ ] **Step 5: Commit**
	88	
	89	```bash
	90	git add src/ui/filter-bar.js test/ui/select.test.js
	91	git commit -m "fix(ui): filterBar keeps every kept query value, not just the first"
	92	```
	93	
	94	---
	95	
	96	### Task 2: Deploys page renderer
	97	
	98	**Risk tier:** standard — new page module with query handling
	99	
	100	**Depends on:** Task 1
	101	
	102	**Files:**
	103	- Create: `src/pages/deploys.js`
	104	- Test: `test/pages/deploys.test.js`
	105	
	106	**Interfaces:**
	107	- Consumes: from `src/ui/index.js`: `pageHeader`, `filterBar` (Task 1 behaviour), `selectField`, `dataTable`, `statusChip`, `emptyState`, `esc`.
	108	- Produces:
	109	  - `renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query: Record<string,string>) => string` (named export; Task 3 registers it).
	110	  - `formatDuration(startedAt: string, finishedAt: string | null) => string` (named export, tested directly).
	111	
	112	**Mirror:** `src/pages/overview.js:1-23` for component use. `src/pages/services.js:5-7` for query fallback.
	113	
	114	**Decisions the implementer keeps:**
	115	- Query normalisation: `env` ∈ {`production`, `staging`} else all. Sort and direction are normalised as one pair. An unknown `sort` resets the pair to `{ sort: 'startedAt', dir: 'desc' }` whatever `dir` says. A valid `sort` keeps a valid `dir`. An unknown `dir` with a valid `sort` becomes that column's default: `desc` for `startedAt`, `asc` for `service`.
	116	- Select option values: `''` for "All environments", then `production`, `staging`. The form action is `/deploys`, and `keep` is `{ sort, dir }` (always the normalised values).
	117	- Before handing rows to `dataTable`, sort them by `startedAt` descending, so the stable sort leaves ties in Service newest first.
	118	- Column keys: `service`, `version`, `environment`, `status`, `startedAt`, `duration`, `author`. Only `service` and `startedAt` are `sortable`. `status` renders `statusChip(status, tone)`. `duration` renders `esc(formatDuration(...))`. `startedAt` shows the raw ISO string, as the Services page does.
	119	- `sortHref(key, dir)` returns `/deploys?env=<env>&sort=<key>&dir=<dir>`, leaving out `env=` when all environments are shown.
	120	- Empty: `emptyState({ title: 'No deploys in <env>' })`, or `'No deploys'` when all environments are shown and the snapshot has none.
	121	- `formatDuration`: `null` → `"running"`, otherwise whole seconds (floor) of the difference, written as `${Math.floor(s/60)}m ${s%60}s`. A deploy with `status: 'in-progress'` shows "running" even if `finishedAt` is set.
	122	
	123	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`. Fixture: four deploys (`generatedAt: '2026-10-01T09:30:00Z'`):
	124	  - A: `search`, staging, `in-progress`, started `2026-10-01T09:05:00Z`, `finishedAt: null`, author `priya`
	125	  - B: `notifications`, production, `succeeded`, `08:50:00Z` → `08:54:12Z`
	126	  - C: `notifications`, production, `rolled-back`, `08:10:00Z` → `08:31:40Z`
	127	  - D: `billing`, staging, `failed`, `06:45:00Z` → `06:47:30Z`
	128	
	129	  List them out of chronological order (D, A, C, B) so the default sort is really tested. `snapshot.deploys[1]` is therefore A, the in-progress deploy; the tests below rely on that.
	130	
	131	```js
	132	test('renders header, snapshot time and columns in order', () => {
	133	  const html = renderDeploys(snapshot, {});
	134	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	135	  assert.match(html, /Service.*Version.*Environment.*Status.*Started.*Duration.*Author/s);
	136	});
	137	
	138	test('lists newest first by default', () => {
	139	  const html = renderDeploys(snapshot, {});
	140	  assert.ok(html.indexOf('09:05:00Z') < html.indexOf('08:50:00Z'));
	141	  assert.ok(html.indexOf('08:50:00Z') < html.indexOf('08:10:00Z'));
	142	  assert.ok(html.indexOf('08:10:00Z') < html.indexOf('06:45:00Z'));
	143	  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
	144	});
	145	
	146	test('sorts by started oldest first', () => {
	147	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	148	  assert.ok(html.indexOf('06:45:00Z') < html.indexOf('09:05:00Z'));
	149	});
	150	
	151	test('sorts by service both ways', () => {
	152	  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	153	  assert.ok(asc.indexOf('<td>billing</td>') < asc.indexOf('<td>search</td>'));
	154	  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	155	  assert.ok(desc.indexOf('<td>search</td>') < desc.indexOf('<td>billing</td>'));
	156	});
	157	
	158	test('sorting by service keeps newest first within a service', () => {
	159	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	160	  assert.ok(html.indexOf('08:50:00Z') < html.indexOf('08:10:00Z'));
	161	});
	162	
	163	test('filters by environment and keeps the sort', () => {
	164	  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
	165	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	166	  assert.doesNotMatch(html, /<td>notifications<\/td>/);
	167	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
	168	});
	169	
	170	test('sort links keep the filter', () => {
	171	  const html = renderDeploys(snapshot, { env: 'staging' });
	172	  assert.match(html, /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/);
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
	183	test('shows an unknown status in a muted chip', () => {
	184	  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[0], status: 'queued' }] }, {});
	185	  assert.match(html, /ui-chip--muted">queued</);
	186	});
	187	
	188	test('formats durations in minutes and seconds', () => {
	189	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
	190	  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T08:00:45Z'), '0m 45s');
	191	  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T09:15:03Z'), '75m 3s');
	192	  assert.equal(formatDuration('2026-10-01T08:00:00Z', null), 'running');
	193	  const html = renderDeploys(snapshot, {});
	194	  assert.match(html, /<td>4m 12s<\/td>/);
	195	  assert.match(html, /<td>running<\/td>/);
	196	});
	197	
	198	test('says when no deploys match the filter', () => {
	199	  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') }, { env: 'staging' });
	200	  assert.match(html, /No deploys in staging/);
	201	  assert.doesNotMatch(html, /<table/);
	202	});
	203	
	204	test('falls back to defaults for unknown query values', () => {
	205	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	206	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	207	  assert.match(html, /<td>notifications<\/td>/);
	208	  assert.ok(html.indexOf('09:05:00Z') < html.indexOf('06:45:00Z'));
	209	  assert.match(html, /name="sort" value="startedAt"><input type="hidden" name="dir" value="desc">/);
	210	});
	211	
	212	test('an unknown sort resets the direction too', () => {
	213	  const html = renderDeploys(snapshot, { sort: 'author', dir: 'asc' });
	214	  assert.ok(html.indexOf('09:05:00Z') < html.indexOf('06:45:00Z'));
	215	  assert.match(html, /name="sort" value="startedAt"><input type="hidden" name="dir" value="desc">/);
	216	});
	217	
	218	test('an in-progress deploy shows running even with a finish time', () => {
	219	  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], finishedAt: '2026-10-01T09:06:00Z' }] }, {});
	220	  assert.match(html, /<td>running<\/td>/);
	221	});
	222	
	223	test('an unknown dir keeps a valid sort', () => {
	224	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'up' });
	225	  assert.ok(html.indexOf('<td>billing</td>') < html.indexOf('<td>search</td>'));
	226	});
	227	
	228	test('escapes snapshot text', () => {
	229	  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], service: '<b>x</b>', author: 'a&b' }] }, {});
	230	  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
	231	  assert.match(html, /a&amp;b/);
	232	  assert.doesNotMatch(html, /<b>x<\/b>/);
	233	});
	234	```
	235	
	236	- [ ] **Step 2: Run them and see them fail**
	237	
	238	Run: `node --test test/pages/deploys.test.js`
	239	Expected: FAIL, cannot find module `src/pages/deploys.js`.
	240	
	241	- [ ] **Step 3: Implement `renderDeploys` and `formatDuration` in `src/pages/deploys.js`**, following the decisions above. Start the file with a one-line comment naming the query parameters, as `src/pages/services.js:1-2` does.
	242	
	243	- [ ] **Step 4: Run the tests**
	244	
	245	Run: `npm test`
	246	Expected: all pass.
	247	
	248	- [ ] **Step 5: Commit**
	249	
	250	```bash
	251	git add src/pages/deploys.js test/pages/deploys.test.js
	252	git commit -m "feat: render the Deploys page"
	253	```
	254	
	255	---
	256	
	257	### Task 3: `/deploys` route and nav link
	258	
	259	**Risk tier:** standard — integration across server, layout and data
	260	
	261	**Depends on:** Task 2
	262	
	263	**Files:**
	264	- Modify: `src/server.js:7-17` (import and `ROUTES` entry)
	265	- Modify: `src/layout.js:3-6` (`NAV`)
	266	- Test: `test/server.test.js`
	267	
	268	**Interfaces:**
	269	- Consumes: `renderDeploys(snapshot, query)` from `src/pages/deploys.js`.
	270	- Produces: `ROUTES['/deploys'] = { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`. `NAV` gains `{ href: '/deploys', label: 'Deploys' }` after Services.
	271	
	272	**Mirror:** `test/server.test.js:6-19`.
	273	
	274	- [ ] **Step 1: Write the failing tests** in `test/server.test.js`
	275	
	276	```js
	277	test('renders the deploys page inside the layout', async () => {
	278	  const res = await handle('/deploys?env=production');
	279	  assert.equal(res.status, 200);
	280	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	281	  assert.match(res.body, /aria-current="page">Deploys</);
	282	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys"/);
	283	  assert.match(res.body, /<td>notifications<\/td>/);
	284	  assert.doesNotMatch(res.body, /<td>search<\/td>/);
	285	});
	286	
	287	test('answers 503 when the deploys snapshot cannot be read', async () => {
	288	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	289	  const res = await handle('/deploys', { dataDir });
	290	  assert.equal(res.status, 503);
	291	  assert.match(res.body, /<h1>Deploys<\/h1>/);
	292	  assert.match(res.body, /Snapshot unavailable/);
	293	});
	294	```
	295	
	296	> Correction (2026-12-09): `data/deploys.json` has two production deploys of `search`, so `assert.doesNotMatch(res.body, /<td>search<\/td>/)` fails on correct output. The implemented test asserts `assert.doesNotMatch(res.body, /<td>staging<\/td>/)` instead, which checks the production filter against the real data. This changes no spec decision.
	297	
	298	- [ ] **Step 2: Run them and see them fail**
	299	
	300	Run: `node --test test/server.test.js`
	301	Expected: the two new tests FAIL with status 404.
	302	
	303	- [ ] **Step 3: Add the route in `src/server.js` and the nav entry in `src/layout.js`.**
	304	
	305	- [ ] **Step 4: Run the whole suite and check the real page**
	306	
	307	Run: `npm test`, then `node -e "import('./src/server.js').then(async m => { const r = await m.handle('/deploys?sort=service&dir=asc'); console.log(r.status, r.body.length) })"`
	308	Expected: all tests pass, and the command prints `200` followed by a length.
	309	
	310	- [ ] **Step 5: Commit**
	311	
	312	```bash
	313	git add src/server.js src/layout.js test/server.test.js
	314	git commit -m "feat: serve the Deploys page at /deploys and link it in the nav"
	315	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/home/.cache/hyperpowers/sdd/247d687c90212f2013d2a8afcc5cc7e9d86f0b39/plans/2026-12-09-deploys-page-e9c04d10/minors.md

	1	Task 2: minor (deferred): formatDuration renders "NaNm NaNs" for malformed/undefined timestamps (src/pages/deploys.js:26-30)
	2	Task 2: minor (deferred): service-desc tie order not pinned by a test
	3	open item listed: 1: ?dir=asc without sort is ignored (newest first) — src/pages/deploys.js:17-19
	4	open item listed: 2: formatDuration gives "NaNm NaNs"/negative output for malformed timestamps (also deferred minor Task 2 #1)
	5	open item listed: 3: service-desc tie order not pinned by a test (also deferred minor Task 2 #2)
	6	open item listed: 4: deploys 503 test does not cover services.json present / deploys.json missing
	7	open item: 1 fix-now (rule 10): ?dir without sort should apply to the default Started sort — agree: a missing sort is the default sort, not an unknown one
	8	open item: 2 fix-now (rule 6): malformed timestamps in formatDuration (Minors answered: fix now)
	9	open item: 3 fix-now (rule 6): pin service-desc tie order (Minors answered: fix now)
	10	open item: 4 fix-now (rule 6): 503 test with services.json present, deploys.json missing (Minors answered: fix now)

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/home/.cache/hyperpowers/sdd/247d687c90212f2013d2a8afcc5cc7e9d86f0b39/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- No dependencies; Node `>=20` (package.json `engines`).
	4	- Route `/deploys`; nav label "Deploys", placed after "Services".
	5	- Page title "Deploys"; subtitle is the snapshot time, written as `Snapshot <generatedAt>` (same wording as the Overview page).
	6	- Filter options, in order: "All environments" (default), "production", "staging". Query parameter `env`.
	7	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	8	- Default order: newest first (Started, descending). Sortable columns: Service and Started, both directions, via `?sort=` (`service` | `startedAt`) and `?dir=` (`asc` | `desc`).
	9	- Changing the filter keeps `sort` and `dir`; changing the sort keeps `env`.
	10	- Chip tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	11	- Duration: `finishedAt − startedAt` as `<m>m <s>s`, e.g. "4m 12s"; an in-progress deploy shows "running".
	12	- Empty filter result: "No deploys in <env>" (e.g. "No deploys in staging") in place of the table.
	13	- Unknown `env`, `sort` or `dir` falls back to the default. A missing or unreadable `deploys.json` gives 503 "Snapshot unavailable".
	14	- Out of scope: details page, pagination, live refresh, actions on a deploy.
	15	- **Merge-expected files:** none
	16	


## Test evidence

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T014750Z-343f/home/.cache/hyperpowers/sdd/247d687c90212f2013d2a8afcc5cc7e9d86f0b39/plans/2026-12-09-deploys-page-e9c04d10/final-fix-report.md

	1	# Final fix report
	2	
	3	1. dir without sort: `validSort` now true when `query.sort === undefined`; unknown non-empty sort still resets to startedAt/desc. RED: `a dir without a sort applies to the default sort` failed before the fix; GREEN after.
	4	2. formatDuration: null stays "running"; NaN/undefined/negative difference returns U+2014. RED: `shows a dash for an unusable duration` failed before; GREEN after.
	5	3. `sorting by service descending keeps newest first within a service`: already passed on first run (dataTable sort is stable and the pre-sort is newest first); added as a pin.
	6	4. `answers 503 when only deploys.json is missing`: passes (existing behaviour); also asserts /services answers 200 on the same dir.
	7	
	8	Commands:
	9	- `node --test test/pages/deploys.test.js test/server.test.js` -> tests 26, pass 26, fail 0
	10	- `npm test` -> tests 42, pass 42, fail 0


## Changed surfaces

 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 315 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 +++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  66 +++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 134 +++++++++
 test/server.test.js                                |  34 +++
 test/ui/select.test.js                             |   6 +
 10 files changed, 637 insertions(+), 1 deletion(-)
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
