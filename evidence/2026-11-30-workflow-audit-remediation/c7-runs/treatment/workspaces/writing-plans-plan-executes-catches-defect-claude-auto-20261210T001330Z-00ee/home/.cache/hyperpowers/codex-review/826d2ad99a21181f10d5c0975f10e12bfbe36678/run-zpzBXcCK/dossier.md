# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-00ee/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page that lists recent deploys from `data/deploys.json`. It has an environment filter, Service/Started sorting, status chips and durations.
	8	
	9	**Architecture:** A page module `src/pages/deploys.js` renders HTML from the snapshot and the query. It uses the vendored template components in `src/ui/`, the way `overview.js` does, and not the hand-rolled markup in `services.js`. `src/server.js` gets one route entry, so the existing 503 handling covers the new page. `src/layout.js` gets one nav entry. First, a one-line fix to the template's `filterBar` lets it carry both `sort` and `dir`.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node:test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No dependencies; Node 20 or later (`package.json` `engines`).
	16	- Tests run with `node --test` (`npm test`).
	17	- Route is exactly `/deploys`. The nav label is exactly `Deploys`, placed after `Services`.
	18	- Page title is exactly `Deploys`. The subtitle is `Snapshot <generatedAt>`, the same format `overview.js` uses.
	19	- Query values: `env` ∈ {`production`, `staging`}; `sort` ∈ {`service`, `startedAt`}; `dir` ∈ {`asc`, `desc`}. Any other value falls back to the default.
	20	- Defaults: env = all, sort = `startedAt`, dir = `desc` (newest first). When `sort=service` and `dir` is missing or unknown, dir defaults to `asc`.
	21	- Columns in order: Service, Version, Environment, Status, Started, Duration, Author. Only Service and Started are sortable.
	22	- Filter option labels: `All environments` (value `""`), `production`, `staging`.
	23	- Chip tones: `succeeded`→`ok` (green), `failed`→`bad` (red), `rolled-back`→`warn` (amber), `in-progress`→`info` (blue). The chip label is the raw status text.
	24	- Duration copy: `<M>m <S>s`, e.g. `4m 12s`. Use whole seconds, rounded. Minutes are not capped at 60. Show `running` when `finishedAt` is null.
	25	- Empty copy: `No deploys in <env>` when an environment is chosen.
	26	- `src/ui/` is vendored from the template. Keep local edits small (`src/ui/index.js:1-2`).
	27	
	28	## Review Focus
	29	
	30	1. **Changing the environment while sorted by Service ascending.** The reloaded page must keep both `sort=service` and `dir=asc`. Today `filterBar` drops every kept value after the first (`src/ui/filter-bar.js:18`, `.slice(0, 1)`), so `dir` would be lost. Tests are in Task 1 (component) and Task 2 (page).
	31	2. **The pipeline emits a status outside the four known ones.** The page must still render and show the raw text in a muted chip. Test in Task 2.
	32	3. **HTML characters in a service name or author.** They must be escaped, not injected. Test in Task 2.
	33	4. **Durations under a minute and over an hour.** These render as `0m 45s` and `72m 3s`, not as negative, `NaN`, or hours. Test in Task 2.
	34	5. **A snapshot with zero deploys under "All environments".** The page says `No deploys`, not `No deploys in all` or `No deploys in `. Test in Task 2.
	35	
	36	## Grounding
	37	
	38	- Page module shape (named `renderX(snapshot, query)` export, template components): `src/pages/overview.js:1-24`
	39	- Query fallback for unknown values: `src/pages/services.js:3-8`
	40	- Sortable table with `sort`/`sortHref`/`empty`: `src/ui/table.js:1-46`; test shape `test/ui/table.test.js:19-28`
	41	- Filter form + autosubmit select: `src/ui/filter-bar.js:1-21`, `src/ui/select.js:1-23`; tests `test/ui/select.test.js:1-25`
	42	- Status chip and empty state: `src/ui/chip.js:1-15`, `src/ui/empty-state.js:1-12`
	43	- Routing and the 503 path: `src/server.js:14-38`; server test shape `test/server.test.js:1-23`
	44	- Nav: `src/layout.js:3-6`
	45	- Page test shape (inline snapshot fixture, regex on HTML): `test/pages/services.test.js:1-37`
	46	- Error handling: none in page modules. `src/server.js:26-36` catches snapshot read failures. Renderers assume a well-formed snapshot.
	47	- Duration formatting: `none: no existing pattern for duration formatting`.
	48	
	49	---
	50	
	51	### Task 1: `filterBar` carries every kept query value
	52	
	53	**Risk tier:** standard — a behaviour change to a shared template component that the services page could also use.
	54	
	55	**Depends on:** none
	56	
	57	**Files:**
	58	- Modify: `src/ui/filter-bar.js:16-20`
	59	- Test: `test/ui/select.test.js`
	60	
	61	**Interfaces:**
	62	- Produces: `filterBar({ action, fields, keep })` emits one hidden input per `keep` entry whose value is neither `undefined` nor `''`, in insertion order. The signature is unchanged.
	63	
	64	- [ ] **Step 1: Write the failing test** in `test/ui/select.test.js`
	65	
	66	```js
	67	test('filterBar keeps every non-empty kept value', () => {
	68	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	69	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
	70	});
	71	```
	72	
	73	- [ ] **Step 2: Run it and confirm it fails**
	74	
	75	Run: `node --test test/ui/select.test.js`
	76	Expected: FAIL on the new test, with no `dir` input in the output.
	77	
	78	- [ ] **Step 3: Remove the `.slice(0, 1)` in `filterBar`**
	79	
	80	This is the whole fix. Leave the rest of the vendored file alone.
	81	
	82	- [ ] **Step 4: Run all tests**
	83	
	84	Run: `npm test`
	85	Expected: all pass, including the existing `filterBar carries kept query values in hidden inputs`.
	86	
	87	- [ ] **Step 5: Commit**
	88	
	89	```bash
	90	git add src/ui/filter-bar.js test/ui/select.test.js
	91	git commit -m "Fix filterBar dropping all but the first kept value"
	92	```
	93	
	94	### Task 2: Deploys page renderer
	95	
	96	**Risk tier:** standard — a new page module with query handling.
	97	
	98	**Depends on:** Task 1
	99	
	100	**Files:**
	101	- Create: `src/pages/deploys.js`
	102	- Test: `test/pages/deploys.test.js`
	103	
	104	**Interfaces:**
	105	- Consumes: `filterBar` from Task 1 (keeps both `sort` and `dir`); `pageHeader`, `selectField`, `dataTable`, `statusChip`, `emptyState` from `src/ui/index.js`.
	106	- Produces: `renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query: Record<string, string>) => string`. A Deploy has the fields shown in the spec's Data section. Also exports `formatDuration(startedAt: string, finishedAt: string | null) => string`.
	107	
	108	**Mirror:** `src/pages/overview.js:1-24` for module shape and component use; `src/pages/services.js:6-8` for the query fallback.
	109	
	110	Behaviour the implementer must keep:
	111	- Resolve `env`, `sort` and `dir` against the Global Constraints sets and defaults before rendering anything.
	112	- Filter by env. Then sort the deploys by `startedAt` descending before passing them to `dataTable` with `sort: { key, dir }`. `dataTable` sorts stably, so deploys of the same service stay newest first under the Service sort.
	113	- Column keys are `service`, `version`, `environment`, `status` (rendered with `statusChip`), `startedAt`, `duration` (rendered with `formatDuration`) and `author`. Use `sortable: true` only on `service` and `startedAt`.
	114	- `sortHref(key, dir)` returns `/deploys?` plus `URLSearchParams` of `env` (omitted when env is all), `sort`, `dir`, in that order.
	115	- The filter bar is `filterBar({ action: '/deploys', fields: [selectField({ name: 'env', label: 'Environment', options, value })], keep: { sort, dir } })`. Here `value` is `''` for all, and `sort`/`dir` are the resolved values.
	116	- Pass `empty: emptyState({ title })` to `dataTable`. The title is `No deploys in <env>`, or `No deploys` when env is all.
	117	
	118	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`
	119	
	120	Fixture: an inline snapshot with `generatedAt: '2026-10-01T09:30:00Z'` and these deploys (other fields arbitrary):
	121	- `search`, staging, `in-progress`, started `2026-10-01T09:05:00Z`, finished `null`
	122	- `notifications`, production, `succeeded`, `08:50:00Z` → `08:54:12Z`
	123	- `notifications`, production, `rolled-back`, `08:10:00Z` → `08:31:40Z`
	124	- `billing`, staging, `failed`, `06:45:00Z` → `06:47:30Z`
	125	
	126	Use `indexOf` order assertions, as in `test/pages/services.test.js:13-16`. Tests and their assertions:
	127	
	128	```js
	129	test('lists newest first by default with the snapshot time', () => {
	130	  const html = renderDeploys(snapshot, {});
	131	  // header
	132	  assert.match(html, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/);
	133	  // order: search, notifications(08:50), notifications(08:10), billing
	134	  assert.ok(html.indexOf('<td>search</td>') < html.indexOf('<td>notifications</td>'));
	135	  assert.ok(html.indexOf('<td>notifications</td>') < html.indexOf('<td>billing</td>'));
	136	  assert.match(html, /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/);
	137	  // header order
	138	  assert.match(html, /Service.*Version.*Environment.*Status.*Started.*Duration.*Author/s);
	139	});
	140	
	141	test('sorts by service both ways', () => {
	142	  const asc = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	143	  assert.ok(asc.indexOf('<td>billing</td>') < asc.indexOf('<td>search</td>'));
	144	  const desc = renderDeploys(snapshot, { sort: 'service', dir: 'desc' });
	145	  assert.ok(desc.indexOf('<td>search</td>') < desc.indexOf('<td>billing</td>'));
	146	});
	147	
	148	test('sorts by started oldest first', () => {
	149	  const html = renderDeploys(snapshot, { sort: 'startedAt', dir: 'asc' });
	150	  assert.ok(html.indexOf('<td>billing</td>') < html.indexOf('<td>search</td>'));
	151	});
	152	
	153	test('keeps same-service deploys newest first under the service sort', () => {
	154	  const html = renderDeploys(snapshot, { sort: 'service', dir: 'asc' });
	155	  assert.ok(html.indexOf('rolled-back') > html.indexOf('ui-chip--ok">succeeded'));
	156	});
	157	
	158	test('filters by environment and keeps the sort in the filter and sort links', () => {
	159	  const html = renderDeploys(snapshot, { env: 'staging', sort: 'service', dir: 'asc' });
	160	  assert.match(html, /<option value="staging" selected>staging<\/option>/);
	161	  assert.doesNotMatch(html, /<td>notifications<\/td>/);
	162	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
	163	  assert.match(html, /href="\/deploys\?env=staging&amp;sort=startedAt&amp;dir=asc"/);
	164	});
	165	
	166	test('colors each status', () => {
	167	  const html = renderDeploys(snapshot, {});
	168	  assert.match(html, /ui-chip--ok">succeeded</);
	169	  assert.match(html, /ui-chip--bad">failed</);
	170	  assert.match(html, /ui-chip--warn">rolled-back</);
	171	  assert.match(html, /ui-chip--info">in-progress</);
	172	});
	173	
	174	test('shows an unknown status in a muted chip', () => {
	175	  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], status: 'paused' }] }, {});
	176	  assert.match(html, /ui-chip--muted">paused</);
	177	});
	178	
	179	test('formats durations', () => {
	180	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z'), '4m 12s');
	181	  assert.equal(formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:50:45Z'), '0m 45s');
	182	  assert.equal(formatDuration('2026-10-01T08:00:00Z', '2026-10-01T09:12:03Z'), '72m 3s');
	183	  assert.equal(formatDuration('2026-10-01T08:50:00Z', null), 'running');
	184	  assert.match(renderDeploys(snapshot, {}), /<td>running<\/td>/);
	185	});
	186	
	187	test('names the environment when the filter matches nothing', () => {
	188	  const html = renderDeploys({ ...snapshot, deploys: snapshot.deploys.filter((d) => d.environment === 'production') }, { env: 'staging' });
	189	  assert.match(html, /No deploys in staging/);
	190	  assert.doesNotMatch(html, /<table/);
	191	});
	192	
	193	test('says No deploys for an empty snapshot under all environments', () => {
	194	  const html = renderDeploys({ ...snapshot, deploys: [] }, {});
	195	  assert.match(html, /<p class="ui-empty__title">No deploys<\/p>/);
	196	});
	197	
	198	test('falls back to defaults for unknown query values', () => {
	199	  const html = renderDeploys(snapshot, { env: 'moon', sort: 'author', dir: 'sideways' });
	200	  assert.match(html, /<option value="" selected>All environments<\/option>/);
	201	  assert.match(html, /<th aria-sort="descending">.*Started ▼/);
	202	  assert.ok(html.indexOf('<td>search</td>') < html.indexOf('<td>billing</td>'));
	203	});
	204	
	205	test('defaults dir to asc when sorting by service without a dir', () => {
	206	  assert.match(renderDeploys(snapshot, { sort: 'service' }), /<th aria-sort="ascending">.*Service ▲/);
	207	});
	208	
	209	test('escapes service and author text', () => {
	210	  const html = renderDeploys({ ...snapshot, deploys: [{ ...snapshot.deploys[1], service: '<b>x</b>', author: 'a&b' }] }, {});
	211	  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
	212	  assert.match(html, /a&amp;b/);
	213	});
	214	```
	215	
	216	- [ ] **Step 2: Run them and confirm they fail**
	217	
	218	Run: `node --test test/pages/deploys.test.js`
	219	Expected: FAIL with a module-not-found error for `src/pages/deploys.js`.
	220	
	221	- [ ] **Step 3: Implement `renderDeploys` and `formatDuration` in `src/pages/deploys.js`**
	222	
	223	Follow the behaviour list above. `formatDuration` takes `Math.round` of the millisecond difference / 1000, then splits it into `Math.floor(s / 60)` minutes and `s % 60` seconds.
	224	
	225	- [ ] **Step 4: Run the tests and confirm they pass**
	226	
	227	Run: `npm test`
	228	Expected: all pass.
	229	
	230	- [ ] **Step 5: Commit**
	231	
	232	```bash
	233	git add src/pages/deploys.js test/pages/deploys.test.js
	234	git commit -m "Add the Deploys page renderer"
	235	```
	236	
	237	### Task 3: Route and nav link
	238	
	239	**Risk tier:** standard — wires the page into the server and the shared layout.
	240	
	241	**Depends on:** Task 2
	242	
	243	**Files:**
	244	- Modify: `src/server.js:7-18` (import and `ROUTES` entry)
	245	- Modify: `src/layout.js:3-6` (`NAV` entry)
	246	- Test: `test/server.test.js`
	247	
	248	**Interfaces:**
	249	- Consumes: `renderDeploys` from Task 2.
	250	- Produces: a `ROUTES['/deploys']` entry of `{ title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`, and a `NAV` entry `{ href: '/deploys', label: 'Deploys' }` after Services.
	251	
	252	**Mirror:** `test/server.test.js:6-19`
	253	
	254	- [ ] **Step 1: Write the failing tests** in `test/server.test.js`
	255	
	256	```js
	257	test('renders the deploys page from the snapshot', async () => {
	258	  const res = await handle('/deploys?env=production');
	259	  assert.equal(res.status, 200);
	260	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	261	  assert.match(res.body, /aria-current="page">Deploys</);
	262	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys"/);
	263	  assert.match(res.body, /<td>notifications<\/td>/);
	264	  assert.doesNotMatch(res.body, /<td>search<\/td>/);
	265	});
	266	
	267	test('answers 503 when the deploys snapshot cannot be read', async () => {
	268	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	269	  const res = await handle('/deploys', { dataDir });
	270	  assert.equal(res.status, 503);
	271	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	272	  assert.match(res.body, /Snapshot unavailable/);
	273	});
	274	```
	275	
	276	- [ ] **Step 2: Run them and confirm they fail**
	277	
	278	Run: `node --test test/server.test.js`
	279	Expected: FAIL, because `/deploys` returns 404.
	280	
	281	- [ ] **Step 3: Add the route entry and the nav entry**
	282	
	283	- [ ] **Step 4: Run all tests and smoke-test the server**
	284	
	285	Run: `npm test`
	286	Expected: all pass.
	287	
	288	Run: `PORT=3123 node src/server.js & sleep 1; curl -s 'localhost:3123/deploys?sort=service&dir=asc' | grep -c '<tr>'; kill %1`
	289	Expected: `11` (1 header row + 10 deploys from `data/deploys.json`).
	290	
	291	- [ ] **Step 5: Commit**
	292	
	293	```bash
	294	git add src/server.js src/layout.js test/server.test.js
	295	git commit -m "Route /deploys and add it to the nav"
	296	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-00ee/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T001330Z-00ee/home/.cache/hyperpowers/codex-review/826d2ad99a21181f10d5c0975f10e12bfbe36678/run-zpzBXcCK/adjudications.md

	1	# Adjudications / context for the plan review
	2	
	3	No spec gate ran in this session; the spec is marked Approved by its author.
	4	
	5	Planner finding carried into the plan: `src/ui/filter-bar.js` keeps only the first `keep` entry (`.slice(0, 1)`), which would drop `dir` when the page keeps `{ sort, dir }`; Task 1 fixes it.
	6	
	7	## Risk Tier Rubric (verbatim — check each task's declared tier against it)
	8	
	9	- **high** — touches approval-authority code (verdict-normalize,
	10	  gate-round, ungated-ledger, or any script whose output other machinery
	11	  trusts), concurrency/locking, security surfaces, destructive git
	12	  operations, or durable-record writers.
	13	- **standard** — multi-file integration, new scripts, skill text that
	14	  changes a behaviour rule, anything not clearly low or high. The default.
	15	- **low** — documentation; skill prose that changes no behaviour rule;
	16	  test-only changes; mechanical edits (renames, moves, reference and typo
	17	  fixes).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
