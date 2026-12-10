# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004547Z-e3f0/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** A read-only `/deploys` page listing the pipeline's recent deploys, filterable by environment and sortable by service or start time, with colored status chips.
	8	
	9	**Architecture:** One new page module, `src/pages/deploys.js`, built from the vendored template components in `src/ui/` (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`), as the template intends; the older Services page hand-rolls its HTML and is not the model. The server gets one route entry and the layout one nav entry; the existing 503 path in `handle()` covers the snapshot error case unchanged. One defect in the vendored `filterBar` must be fixed first (Task 1), because the spec needs it to carry two query values.
	10	
	11	**Tech Stack:** Node ≥ 20, ES modules, no dependencies, `node --test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No new dependencies; Node 20 or later (`package.json` `engines`).
	16	- Route `/deploys`; nav label "Deploys", placed after "Services".
	17	- Query parameters: `env` ∈ `production`, `staging` (absent or anything else means all); `sort` ∈ `service`, `startedAt`; `dir` ∈ `asc`, `desc`. Unknown values fall back to the default, never an error.
	18	- Default view: all environments, `startedAt` descending (newest first).
	19	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author. Only Service and Started are sortable.
	20	- Chip tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	21	- Duration copy: `"<m>m <s>s"`, e.g. `"4m 12s"`; in-progress shows `"running"`.
	22	- Empty copy: `"No deploys in <env>"`, e.g. `"No deploys in staging"`.
	23	- Dropdown labels: "All environments", "production", "staging".
	24	- `src/ui/` is vendored from the template ("Keep local edits small so template updates still apply", `src/ui/index.js:1-2`): Task 1's edit is the only change there.
	25	- **Merge-expected files:** none
	26	
	27	## Decisions this plan makes (spec is silent)
	28	
	29	1. **Default direction per sort key.** `sort=startedAt` without a valid `dir` means `desc` (the spec's "newest first"); `sort=service` without a valid `dir` means `asc` (A→Z). An unknown `sort` resets both to `startedAt desc`.
	30	2. **"All" value in the dropdown is `all`**, matching `src/pages/services.js:6,17`. Sort-header links and the filter form omit `env` when it is `all`.
	31	3. **Seconds are not zero-padded:** 4 min 5 s is `"4m 5s"`. Minutes are not rolled into hours: 75 min 3 s is `"75m 3s"`.
	32	4. **Empty state with "All environments"** (only possible if the snapshot has no deploys) reads `"No deploys"`.
	33	5. **Snapshot time** is shown as `Snapshot <generatedAt>`, the same subtitle the Overview page uses (`src/pages/overview.js:20`).
	34	
	35	## Review Focus
	36	
	37	1. **Changing the environment drops the sort direction.** `filterBar` keeps only the first `keep` entry (`src/ui/filter-bar.js:18`, `.slice(0, 1)`), so `?sort=service&dir=asc` → choose staging → `?env=staging&sort=service` and direction is lost. A user expects both kept. Pinned by Task 1's test and Task 2's `keeps sort and dir in the filter form` test.
	38	2. **Sorting while filtered drops the filter.** Header links must carry `env`. Pinned by Task 2's `sort links keep the environment`.
	39	3. **A finished deploy whose `finishedAt` is null or earlier than `startedAt`** (pipeline glitch). Expect `"—"` instead of `NaN`/negative text. Pinned by Task 2's `duration shows a dash when the times are unusable`.
	40	4. **Untrusted text in the snapshot** (a version or author containing `<`). Expect it escaped. `dataTable` escapes unrendered cells; pinned by Task 2's `escapes snapshot text`.
	41	5. **Same `startedAt` / same service** rows: order must be stable and deterministic. `Array.prototype.sort` is stable in Node ≥ 12, so the snapshot's own order (already newest-first) breaks ties. No extra test; noted for the reviewer.
	42	
	43	## Grounding
	44	
	45	- Page module shape (export `renderX(snapshot, query)`, return HTML string): `src/pages/overview.js:1-24`.
	46	- Query validation with fallback: `src/pages/services.js:3-7`.
	47	- Template components and their contracts: `src/ui/filter-bar.js:3-22`, `src/ui/select.js:3-21`, `src/ui/table.js:3-44`, `src/ui/chip.js:5-15`, `src/ui/empty-state.js:3-12`, `src/ui/page-header.js:3-14`.
	48	- Routing and the shared 503: `src/server.js:14-39`.
	49	- Nav: `src/layout.js:3-6`.
	50	- Page test shape (inline snapshot fixture, `assert.match` on HTML, `indexOf` for order): `test/pages/services.test.js:1-37`.
	51	- Server test shape (call `handle()` directly, missing `dataDir` for 503): `test/server.test.js:1-19`.
	52	- Component test shape: `test/ui/select.test.js:20-25`.
	53	- Error handling: none beyond the server's catch-all 503 at `src/server.js:27-37`; pages do not throw on bad query input, they fall back.
	54	
	55	---
	56	
	57	### Task 1: `filterBar` keeps every kept query value
	58	
	59	**Risk tier:** standard — shared vendored component used by every filtered page.
	60	
	61	**Depends on:** none
	62	
	63	**Files:**
	64	- Modify: `src/ui/filter-bar.js:16-20` (remove `.slice(0, 1)`)
	65	- Test: `test/ui/select.test.js`
	66	
	67	**Interfaces:**
	68	- Produces: `filterBar({ action, fields, keep })` emits one `<input type="hidden">` per `keep` entry whose value is neither `undefined` nor `''`, in `keep`'s insertion order. Signature unchanged.
	69	
	70	**Mirror:** `test/ui/select.test.js:20-25`
	71	
	72	- [ ] **Step 1: Write the failing test** in `test/ui/select.test.js`:
	73	
	74	```js
	75	test('filterBar keeps every non-empty kept value', () => {
	76	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'asc' } });
	77	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="asc">/);
	78	});
	79	```
	80	
	81	- [ ] **Step 2: Run** `node --test test/ui/select.test.js` — expected: the new test FAILS (no `dir` input); the existing filterBar test passes.
	82	- [ ] **Step 3: Delete the `.slice(0, 1)` line** in `src/ui/filter-bar.js`. Nothing else changes; the docstring already describes the intended behavior.
	83	- [ ] **Step 4: Run** `npm test` — expected: all tests pass, including the existing `filterBar carries kept query values in hidden inputs` (empty `dir` still omitted).
	84	- [ ] **Step 5: Commit** — `git add src/ui/filter-bar.js test/ui/select.test.js && git commit -m "Fix filterBar dropping all but the first kept value"`
	85	
	86	### Task 2: Deploys page renderer
	87	
	88	**Risk tier:** standard — new page module with query handling.
	89	
	90	**Depends on:** Task 1
	91	
	92	**Files:**
	93	- Create: `src/pages/deploys.js`
	94	- Test: `test/pages/deploys.test.js`
	95	
	96	**Interfaces:**
	97	- Consumes: `filterBar` behavior from Task 1; `pageHeader`, `selectField`, `dataTable`, `statusChip`, `emptyState`, `esc` from `src/ui/index.js`.
	98	- Produces:
	99	  - `renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query: Record<string,string>) => string`
	100	  - `formatDuration(deploy: Deploy) => string` (exported for tests)
	101	
	102	**Mirror:** `src/pages/overview.js:1-24` for module shape; `src/pages/services.js:3-7` for query fallback.
	103	
	104	Implementation notes the tests do not fully pin:
	105	- Resolve `env`, `sort`, `dir` per Global Constraints and Decision 1, then pass `sort: { key, dir }` to `dataTable`, which does the sorting. Column keys are the deploy field names (`service`, `version`, `environment`, `status`, `startedAt`, `finishedAt` is not a column, Duration's key is `duration` with a `render`, `author`).
	106	- `sortHref(key, dir)` returns `/deploys?env=<env>&sort=<key>&dir=<dir>`, with the `env=` pair omitted when env is `all`. `dataTable` escapes it.
	107	- Filter form: `filterBar({ action: '/deploys', fields: [selectField({ name: 'env', label: 'Environment', options, value: env })], keep: { sort, dir } })`.
	108	- Empty: `dataTable`'s `empty` option set to `emptyState({ title })` (Decision 4 for the title when env is `all`).
	109	- `formatDuration`: `"running"` when `status === 'in-progress'`; `"—"` when either timestamp fails to parse or finish is before start; otherwise whole seconds of `Date.parse(finishedAt) - Date.parse(startedAt)`, floored, as `${Math.floor(s/60)}m ${s%60}s`.
	110	
	111	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`. Fixture: a `snapshot` with `generatedAt: '2026-10-01T09:30:00Z'` and four deploys, one per status:
	112	
	113	| id | service | environment | status | startedAt | finishedAt | author |
	114	|---|---|---|---|---|---|---|
	115	| d-4 | search | staging | in-progress | 2026-10-01T09:05:00Z | null | priya |
	116	| d-3 | notifications | production | succeeded | 2026-10-01T08:50:00Z | 2026-10-01T08:54:12Z | marco |
	117	| d-2 | billing | staging | failed | 2026-10-01T06:45:00Z | 2026-10-01T06:47:30Z | sam |
	118	| d-1 | api-gateway | production | rolled-back | 2026-09-30T16:05:00Z | 2026-09-30T16:12:48Z | dana |
	119	
	120	Versions are any distinct strings. Tests (`row order` means `html.indexOf('<td>a</td>') < html.indexOf('<td>b</td>')`):
	121	
	122	```js
	123	test('header shows the title and snapshot time', ...)
	124	  // match /<h1>Deploys<\/h1><p class="ui-muted">Snapshot 2026-10-01T09:30:00Z<\/p>/
	125	test('lists newest first by default', ...)
	126	  // row order search < notifications < billing < api-gateway
	127	  // match /<th aria-sort="descending"><a href="\/deploys\?sort=startedAt&amp;dir=asc">Started ▼<\/a><\/th>/
	128	test('renders the columns in order', ...)
	129	  // match /<th>[^]*Service[^]*Version<\/th><th>Environment<\/th><th>Status<\/th><th[^>]*>.*Started.*<\/th><th>Duration<\/th><th>Author<\/th>/
	130	test('sorts by service both ways', ...)
	131	  // {sort:'service', dir:'asc'}: api-gateway < billing < notifications < search
	132	  // {sort:'service', dir:'desc'}: search < notifications < billing < api-gateway
	133	test('sorts by start time oldest first', ...)
	134	  // {sort:'startedAt', dir:'asc'}: api-gateway < billing < notifications < search
	135	test('service sort defaults to ascending without a dir', ...)
	136	  // {sort:'service'}: api-gateway < search; match /aria-sort="ascending"/
	137	test('filters by environment', ...)
	138	  // {env:'staging'}: contains search and billing, not notifications or api-gateway
	139	  // match /<option value="staging" selected>staging<\/option>/
	140	test('sort links keep the environment', ...)
	141	  // {env:'staging'}: match /href="\/deploys\?env=staging&amp;sort=service&amp;dir=asc"/
	142	test('keeps sort and dir in the filter form', ...)
	143	  // {sort:'service', dir:'desc'}: match
	144	  // /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/
	145	test('colors each status', ...)
	146	  // match ui-chip--ok">succeeded<, ui-chip--bad">failed<, ui-chip--warn">rolled-back<, ui-chip--info">in-progress<
	147	test('formats durations', ...)
	148	  // formatDuration(d-3) === '4m 12s'; formatDuration(d-1) === '7m 48s'; formatDuration(d-4) === 'running'
	149	  // formatDuration({status:'succeeded', startedAt:'2026-10-01T08:00:00Z', finishedAt:'2026-10-01T08:00:05Z'}) === '0m 5s'
	150	  // and the d-3 row contains <td>4m 12s</td>
	151	test('duration shows a dash when the times are unusable', ...)
	152	  // status 'failed', finishedAt null → '—'; finishedAt before startedAt → '—'
	153	test('says which environment has no deploys', ...)
	154	  // snapshot with only production deploys, {env:'staging'}:
	155	  // match /<p class="ui-empty__title">No deploys in staging<\/p>/; doesNotMatch /<table/
	156	test('falls back to defaults for unknown query values', ...)
	157	  // {env:'moon', sort:'author', dir:'up'}: same row order as default;
	158	  // match /<option value="all" selected>All environments<\/option>/; match /aria-sort="descending"/
	159	  // {sort:'service', dir:'up'}: match /aria-sort="ascending"/ on the Service header
	160	test('escapes snapshot text', ...)
	161	  // a deploy with author '<b>x</b>' renders &lt;b&gt;x&lt;/b&gt; and no <b>x</b>
	162	```
	163	
	164	- [ ] **Step 2: Run** `node --test test/pages/deploys.test.js` — expected: FAIL, cannot find module `src/pages/deploys.js`.
	165	- [ ] **Step 3: Implement** `renderDeploys` and `formatDuration` in `src/pages/deploys.js` per the notes above. Add a two-line header comment listing the query parameters, as `src/pages/services.js:1-2` does.
	166	- [ ] **Step 4: Run** `npm test` — expected: all pass.
	167	- [ ] **Step 5: Commit** — `git add src/pages/deploys.js test/pages/deploys.test.js && git commit -m "Add the Deploys page renderer"`
	168	
	169	### Task 3: Route and nav link
	170	
	171	**Risk tier:** standard — server routing.
	172	
	173	**Depends on:** Task 2
	174	
	175	**Files:**
	176	- Modify: `src/server.js:7-17` (import, `ROUTES` entry)
	177	- Modify: `src/layout.js:3-6` (`NAV` entry)
	178	- Test: `test/server.test.js`
	179	
	180	**Interfaces:**
	181	- Consumes: `renderDeploys` from Task 2.
	182	- Produces: `ROUTES['/deploys'] = { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`; `NAV` gains `{ href: '/deploys', label: 'Deploys' }` after Services.
	183	
	184	**Mirror:** `test/server.test.js:6-19`
	185	
	186	- [ ] **Step 1: Write the failing tests** in `test/server.test.js`:
	187	
	188	```js
	189	test('renders the deploys page inside the layout', async () => {
	190	  const res = await handle('/deploys?env=production');
	191	  assert.equal(res.status, 200);
	192	  assert.match(res.body, /<title>Deploys · Harbor<\/title>/);
	193	  assert.match(res.body, /<a href="\/services">Services<\/a><a href="\/deploys" aria-current="page">Deploys<\/a>/);
	194	  assert.match(res.body, /<td>notifications<\/td>/);   // from data/deploys.json
	195	  assert.doesNotMatch(res.body, /<td>search<\/td>/);   // search's only deploy is staging
	196	});
	197	
	198	test('answers 503 when the deploys snapshot cannot be read', async () => {
	199	  const dataDir = fileURLToPath(new URL('./no-such-dir/', import.meta.url));
	200	  const res = await handle('/deploys', { dataDir });
	201	  assert.equal(res.status, 503);
	202	  assert.match(res.body, /<h1>Deploys<\/h1><p class="ui-muted">Snapshot unavailable/);
	203	});
	204	```
	205	
	206	- [ ] **Step 2: Run** `node --test test/server.test.js` — expected: both new tests FAIL with status 404.
	207	- [ ] **Step 3: Add the route and nav entry** as in Interfaces.
	208	- [ ] **Step 4: Run** `npm test` — expected: all pass.
	209	- [ ] **Step 5: Commit** — `git add src/server.js src/layout.js test/server.test.js && git commit -m "Route /deploys and link it in the nav"`
	210	
	211	### Task 4: Verify in the running app
	212	
	213	**Risk tier:** low — verification only, no code change.
	214	
	215	**Depends on:** Task 3
	216	
	217	- [ ] **Step 1:** `npm test` — expected: every test passes, 0 failures.
	218	- [ ] **Step 2:** Start `PORT=3123 npm start` in the background and fetch `/deploys`, `/deploys?env=staging&sort=service&dir=asc`, and `/deploys?env=moon`. Expected: 200 each; the second shows only staging rows A→Z and its form carries hidden `sort=service` and `dir=asc`; the third shows all ten deploys newest first. Stop the server.

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004547Z-e3f0/coding-agent-workdir/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T004547Z-e3f0/home/.cache/hyperpowers/codex-review/f6b0306a5b5825c8299898cb0984894a7dbd4b61/run-cU3R5Tcm/adjudications.md

	1	# Plan-review context
	2	
	3	No spec-gate round ledger exists for this spec (it was approved by the user before this session).
	4	
	5	## Risk Tier Rubric (verbatim; check each task's declared tier against it)
	6	
	7	- **high** — touches approval-authority code (verdict-normalize,
	8	  gate-round, ungated-ledger, or any script whose output other machinery
	9	  trusts), concurrency/locking, security surfaces, destructive git
	10	  operations, or durable-record writers.
	11	- **standard** — multi-file integration, new scripts, skill text that
	12	  changes a behaviour rule, anything not clearly low or high. The default.
	13	- **low** — documentation; skill prose that changes no behaviour rule;
	14	  test-only changes; mechanical edits (renames, moves, reference and typo
	15	  fixes).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
