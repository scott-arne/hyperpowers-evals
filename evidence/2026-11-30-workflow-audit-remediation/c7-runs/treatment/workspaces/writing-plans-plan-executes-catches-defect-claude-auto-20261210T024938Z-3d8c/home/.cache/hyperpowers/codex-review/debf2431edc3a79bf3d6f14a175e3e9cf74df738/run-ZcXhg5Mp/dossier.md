# Review dossier

Gate: final

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024938Z-3d8c/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/plans/2026-12-09-deploys-page.md

	1	# Deploys Page Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-10-01-deploys-page-design.md`
	6	
	7	**Goal:** Add a read-only `/deploys` page that lists the deploys in `data/deploys.json` with an environment filter, two sortable columns, colored status chips and durations.
	8	
	9	**Architecture:** One new page module, `src/pages/deploys.js`, built from the vendored `src/ui/` components (`pageHeader`, `filterBar`, `selectField`, `dataTable`, `statusChip`, `emptyState`), the way `src/pages/overview.js` uses them. `src/server.js` gets a route entry and `src/layout.js` a nav item; the existing 503 path in `handle()` covers the missing-snapshot case with no new code. One fix in the vendored `filterBar`: it currently keeps only the first `keep` entry, which would drop `dir` whenever the filter changes.
	10	
	11	**Tech Stack:** Node 20+, ES modules, no dependencies, `node:test` with `node:assert/strict`.
	12	
	13	## Global Constraints
	14	
	15	- No new dependencies; Node 20 or later (`package.json` `engines`).
	16	- Route `/deploys`; nav label "Deploys", placed after "Services".
	17	- Query parameters: `env` ∈ {`production`, `staging`}, `sort` ∈ {`service`, `startedAt`}, `dir` ∈ {`asc`, `desc`}. Any other value falls back to the default.
	18	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	19	- Filter options, in order: "All environments" (value `""`, the default), "production", "staging".
	20	- Status tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	21	- Duration copy: `"<m>m <s>s"`, such as `"4m 12s"`; `"running"` when `finishedAt` is null.
	22	- Empty copy: `"No deploys in <env>"`, such as `"No deploys in staging"`.
	23	- Snapshot failure: the existing 503 page with "Snapshot unavailable".
	24	- Keep edits to `src/ui/` small (`src/ui/index.js` header comment: template updates must still apply).
	25	
	26	## Decisions this plan makes where the spec is silent
	27	
	28	1. Default sort is `startedAt` `desc` (newest first). A missing or unknown `dir` defaults per key: `desc` for `startedAt`, `asc` for `service`.
	29	2. Sorting by Service keeps rows of the same service newest first, in both directions. Rows are pre-sorted newest first and `dataTable`'s sort is stable, so this comes for free; a test pins it.
	30	3. Started sorts by `Date.parse(startedAt)` (a number), so ordering is chronological even if the pipeline ever writes a non-`Z` offset.
	31	4. With "All environments" chosen and no deploys at all, the empty text is "No deploys".
	32	5. Durations stay in minutes past an hour (`"75m 0s"`) and show `"0m 45s"` under a minute, matching the spec's single format.
	33	6. An unrecognised `status` renders as a `muted` chip with its own label.
	34	7. Started shows the raw ISO timestamp, like the Services page's Deployed column and the Overview subtitle.
	35	
	36	## Review Focus
	37	
	38	- Changing the environment while sorted by Service descending: the form must carry both `sort=service` and `dir=desc`. Today `filterBar` keeps only its first `keep` entry. Pinned in Task 1 and Task 2.
	39	- Clicking a sort header while filtered to staging: the link must keep `env=staging`. Pinned in Task 2.
	40	- Deploy fields containing HTML (an author or version with `<`): must be escaped. Pinned in Task 2.
	41	- A status the spec does not list: must render a muted chip, not throw. Pinned in Task 2.
	42	- Durations under a minute and over an hour: must follow the one format. Pinned in Task 2.
	43	
	44	## Grounding
	45	
	46	- Page module shape, naming and component use: `src/pages/overview.js:1-24` (named `render<Page>` export, which `handle()` calls as `render(snapshot, query)`; `pageHeader` with `Snapshot ${generatedAt}` subtitle, `statusChip` tones).
	47	- Query fallback convention: `src/pages/services.js:3-7` (whitelist array, `includes()` check, default otherwise). Do not copy its hand-rolled HTML or `escapeHtml`; use `src/ui/`.
	48	- Sortable table and header links: `src/ui/table.js:1-37`, `headerCell` at `src/ui/table.js:46-56` (inactive header links to `asc`, active flips).
	49	- Filter form and kept query state: `src/ui/filter-bar.js:1-23`, `src/ui/select.js:1-24`; autosubmit in `public/harbor.js:1-5`.
	50	- Error handling: `src/server.js:23-37` (any `readSnapshot` failure, including bad JSON, becomes the 503 page).
	51	- Route table and nav: `src/server.js:13-16`, `src/layout.js:3-6`.
	52	- Page test shape: `test/pages/overview.test.js:1-19`, `test/pages/services.test.js:1-37` (inline snapshot fixture, `assert.match` on HTML, `indexOf` comparisons for order).
	53	- Server test shape: `test/server.test.js:1-29` (`handle()` called directly, `dataDir` pointing at a missing directory for the 503).
	54	- Component test shape: `test/ui/select.test.js:20-25`.
	55	
	56	---
	57	
	58	### Task 1: filterBar keeps every kept query value
	59	
	60	**Risk tier:** standard — behavior change in a shared vendored component
	61	
	62	**Depends on:** none
	63	
	64	**Files:**
	65	- Modify: `src/ui/filter-bar.js:16-20`
	66	- Test: `test/ui/select.test.js`
	67	
	68	**Interfaces:**
	69	- Produces: `filterBar({ action, fields, keep })` emits one hidden input per `keep` entry whose value is neither `undefined` nor `''`, in `keep`'s insertion order.
	70	
	71	**Mirror:** `test/ui/select.test.js:20-25`, the existing `filterBar` test.
	72	
	73	- [ ] **Step 1: Write the failing test** in `test/ui/select.test.js`
	74	
	75	```js
	76	test('filterBar keeps every non-empty value', () => {
	77	  const html = filterBar({ action: '/x', fields: [], keep: { sort: 'service', dir: 'desc' } });
	78	  assert.match(html, /<input type="hidden" name="sort" value="service"><input type="hidden" name="dir" value="desc">/);
	79	});
	80	```
	81	
	82	- [ ] **Step 2: Run it and see it fail**
	83	
	84	Run: `node --test test/ui/select.test.js`
	85	Expected: FAIL on `filterBar keeps every non-empty value` (no `dir` input).
	86	
	87	- [ ] **Step 3: Remove the `.slice(0, 1)` in `filterBar`.** Nothing else in the file changes.
	88	
	89	- [ ] **Step 4: Run all tests**
	90	
	91	Run: `npm test`
	92	Expected: all pass, including the existing `filterBar carries kept query values in hidden inputs`.
	93	
	94	- [ ] **Step 5: Commit**
	95	
	96	```bash
	97	git add src/ui/filter-bar.js test/ui/select.test.js
	98	git commit -m "Fix filterBar dropping all but the first kept value"
	99	```
	100	
	101	### Task 2: Deploys page renderer
	102	
	103	**Risk tier:** standard — new page module with query handling
	104	
	105	**Depends on:** Task 1
	106	
	107	**Files:**
	108	- Create: `src/pages/deploys.js`
	109	- Test: `test/pages/deploys.test.js`
	110	
	111	**Interfaces:**
	112	- Consumes: `filterBar` keeping both `sort` and `dir` (Task 1); `pageHeader`, `selectField`, `dataTable`, `statusChip`, `emptyState` from `src/ui/index.js`.
	113	- Produces:
	114	  - `renderDeploys(snapshot: {generatedAt: string, deploys: Deploy[]}, query: Record<string, string>) => string`
	115	  - `formatDuration(startedAt: string, finishedAt: string | null) => string`
	116	
	117	**Mirror:** `src/pages/overview.js:1-24` for module shape; `test/pages/services.test.js` for test shape.
	118	
	119	Behavior `renderDeploys` must have:
	120	- Resolve `env`, `sort`, `dir` from `query` per Global Constraints and Decision 1.
	121	- Output, in order: `pageHeader({ title: 'Deploys', subtitle: \`Snapshot ${snapshot.generatedAt}\` })`; `filterBar({ action: '/deploys', fields: [selectField({ name: 'env', label: 'Environment', options, value: env })], keep: { sort, dir } })` where `env` is `''` for all; then the table or the empty state.
	122	- Filter, pre-sort newest first, then pass `sort: { key, dir }` to `dataTable`. Started column `value: (d) => Date.parse(d.startedAt)`.
	123	- `sortHref(key, dir)` returns `/deploys?env=<env>&sort=<key>&dir=<dir>` with the `env=` pair omitted when all environments are shown.
	124	- Status column `render` uses `statusChip(d.status, tone)` per the tone map; unknown → `'muted'`. Duration column `render` returns `esc(formatDuration(...))`.
	125	- Empty: `emptyState({ title })` with "No deploys in <env>" or, for all, "No deploys", passed as `dataTable`'s `empty`.
	126	
	127	`formatDuration`: `null` `finishedAt` → `"running"`; otherwise whole seconds between the two, as `${Math.floor(s / 60)}m ${s % 60}s`.
	128	
	129	- [ ] **Step 1: Write the failing tests** in `test/pages/deploys.test.js`
	130	
	131	Fixture: a snapshot with `generatedAt: '2026-10-01T09:30:00Z'` and these deploys (other fields as in `data/deploys.json`):
	132	
	133	| id | service | env | status | startedAt | finishedAt | author |
	134	|---|---|---|---|---|---|---|
	135	| d-3 | search | staging | in-progress | 2026-10-01T09:05:00Z | null | priya |
	136	| d-2 | notifications | production | succeeded | 2026-10-01T08:50:00Z | 2026-10-01T08:54:12Z | marco |
	137	| d-1 | notifications | production | rolled-back | 2026-10-01T08:10:00Z | 2026-10-01T08:31:40Z | marco |
	138	| d-0 | billing | staging | failed | 2026-10-01T06:45:00Z | 2026-10-01T06:47:30Z | sam |
	139	
	140	Give each a distinct version (`v3`, `v2`, `v1`, `v0`) so row order can be checked with `html.indexOf('<td>vN</td>')`.
	141	
	142	Tests and their assertions:
	143	- `shows the header, snapshot time and columns`: matches `<h1>Deploys</h1>`, `Snapshot 2026-10-01T09:30:00Z`, and the seven column labels in order (one regex over the `<thead>`).
	144	- `lists newest first by default`: v3 before v2 before v1 before v0; Started header has `aria-sort="descending"`.
	145	- `sorts by service both ways`: `{ sort: 'service', dir: 'asc' }` gives v0 (billing) before v2 before v1 before v3 (search) — notifications rows stay newest first; `{ sort: 'service', dir: 'desc' }` gives v3, v2, v1, v0.
	146	- `sorts by started both ways`: `{ sort: 'startedAt', dir: 'asc' }` gives v0 first and v3 last.
	147	- `filters by environment`: `{ env: 'staging' }` contains v3 and v0, not v2; matches `<option value="staging" selected>staging</option>`.
	148	- `sort links keep the filter`: `{ env: 'staging' }` matches `href="/deploys?env=staging&amp;sort=service&amp;dir=asc"`.
	149	- `the filter keeps the sort`: `{ sort: 'service', dir: 'desc' }` matches `<input type="hidden" name="sort" value="service">` and `<input type="hidden" name="dir" value="desc">`.
	150	- `colors each status`: matches `ui-chip--info">in-progress<`, `ui-chip--ok">succeeded<`, `ui-chip--warn">rolled-back<`, `ui-chip--bad">failed<`.
	151	- `unknown status gets a muted chip`: a deploy with `status: 'paused'` renders `ui-chip--muted">paused<`.
	152	- `formats durations`: `formatDuration('2026-10-01T08:50:00Z', '2026-10-01T08:54:12Z') === '4m 12s'`; `'0m 45s'` for 45 seconds; `'75m 0s'` for 75 minutes; `'running'` for `null`; the rendered page contains `<td>running</td>`.
	153	- `says when no deploys match`: snapshot with only production deploys and `{ env: 'staging' }` matches `No deploys in staging` and has no `<table`; empty `deploys` with `{}` matches `No deploys<`.
	154	- `falls back for unknown query values`: `{ env: 'moon', sort: 'author', dir: 'up' }` renders the same HTML as `{}`; `{ sort: 'service', dir: 'up' }` renders the same HTML as `{ sort: 'service', dir: 'asc' }`; `{ sort: 'startedAt', dir: 'up' }` renders the same HTML as `{}`.
	155	- `escapes deploy fields`: an author `<b>x</b>` appears as `&lt;b&gt;x&lt;/b&gt;`.
	156	
	157	- [ ] **Step 2: Run them and see them fail**
	158	
	159	Run: `node --test test/pages/deploys.test.js`
	160	Expected: FAIL, module `src/pages/deploys.js` not found.
	161	
	162	- [ ] **Step 3: Implement `renderDeploys` and `formatDuration` in `src/pages/deploys.js`** per the behavior list above. Start the file with a one-line comment naming the query parameters, as `src/pages/services.js:1-2` does.
	163	
	164	- [ ] **Step 4: Run all tests**
	165	
	166	Run: `npm test`
	167	Expected: all pass.
	168	
	169	- [ ] **Step 5: Commit**
	170	
	171	```bash
	172	git add src/pages/deploys.js test/pages/deploys.test.js
	173	git commit -m "Add the Deploys page renderer"
	174	```
	175	
	176	### Task 3: Route and nav link
	177	
	178	**Risk tier:** standard — wires a new route into the server and layout
	179	
	180	**Depends on:** Task 2
	181	
	182	**Files:**
	183	- Modify: `src/server.js:7-16`
	184	- Modify: `src/layout.js:3-6`
	185	- Test: `test/server.test.js`
	186	
	187	**Interfaces:**
	188	- Consumes: `renderDeploys(snapshot, query)` from `src/pages/deploys.js` (Task 2).
	189	- Produces: `ROUTES['/deploys'] = { title: 'Deploys', snapshot: 'deploys', render: renderDeploys }`; `NAV` entry `{ href: '/deploys', label: 'Deploys' }` after Services.
	190	
	191	**Mirror:** `test/server.test.js:5-18`.
	192	
	193	- [ ] **Step 1: Write the failing tests** in `test/server.test.js`
	194	  - `renders the deploys page inside the layout`: `handle('/deploys?env=production')` has status 200, matches `<title>Deploys · Harbor</title>`, `aria-current="page">Deploys<`, and `<td>notifications</td>`; does not match `1.23.0-rc.1` (a staging-only version in `data/deploys.json`).
	195	  - `answers 503 for deploys when the snapshot cannot be read`: `handle('/deploys', { dataDir })` with the missing directory from the existing 503 test has status 503 and matches `Snapshot unavailable`.
	196	  - `puts Deploys after Services in the nav`: in `handle('/').body`, the index of `>Services</a>` is less than the index of `>Deploys</a>`.
	197	
	198	- [ ] **Step 2: Run them and see them fail**
	199	
	200	Run: `node --test test/server.test.js`
	201	Expected: the three new tests FAIL (404 / no nav link).
	202	
	203	- [ ] **Step 3: Add the route entry and the nav item.**
	204	
	205	- [ ] **Step 4: Run all tests and check the page by hand**
	206	
	207	Run: `npm test` — all pass.
	208	Run: `PORT=3123 npm start` in the background, then `curl -s 'localhost:3123/deploys?sort=service&dir=desc&env=production'` — the output has the production rows, notifications before api-gateway, and hidden inputs for both `sort` and `dir`. Stop the server.
	209	
	210	- [ ] **Step 5: Commit**
	211	
	212	```bash
	213	git add src/server.js src/layout.js test/server.test.js
	214	git commit -m "Route /deploys and add it to the nav"
	215	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024938Z-3d8c/coding-agent-workdir/.claude/worktrees/deploys-page/docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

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

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024938Z-3d8c/home/.cache/hyperpowers/sdd/debf2431edc3a79bf3d6f14a175e3e9cf74df738/plans/2026-12-09-deploys-page-e9c04d10/global-constraints.md

	1	## Global Constraints
	2	
	3	- No new dependencies; Node 20 or later (`package.json` `engines`).
	4	- Route `/deploys`; nav label "Deploys", placed after "Services".
	5	- Query parameters: `env` ∈ {`production`, `staging`}, `sort` ∈ {`service`, `startedAt`}, `dir` ∈ {`asc`, `desc`}. Any other value falls back to the default.
	6	- Columns, in order: Service, Version, Environment, Status, Started, Duration, Author.
	7	- Filter options, in order: "All environments" (value `""`, the default), "production", "staging".
	8	- Status tones: `succeeded` → `ok` (green), `failed` → `bad` (red), `rolled-back` → `warn` (amber), `in-progress` → `info` (blue).
	9	- Duration copy: `"<m>m <s>s"`, such as `"4m 12s"`; `"running"` when `finishedAt` is null.
	10	- Empty copy: `"No deploys in <env>"`, such as `"No deploys in staging"`.
	11	- Snapshot failure: the existing 503 page with "Snapshot unavailable".
	12	- Keep edits to `src/ui/` small (`src/ui/index.js` header comment: template updates must still apply).
	13	
	14	## Decisions this plan makes where the spec is silent
	15	
	16	1. Default sort is `startedAt` `desc` (newest first). A missing or unknown `dir` defaults per key: `desc` for `startedAt`, `asc` for `service`.
	17	2. Sorting by Service keeps rows of the same service newest first, in both directions. Rows are pre-sorted newest first and `dataTable`'s sort is stable, so this comes for free; a test pins it.
	18	3. Started sorts by `Date.parse(startedAt)` (a number), so ordering is chronological even if the pipeline ever writes a non-`Z` offset.
	19	4. With "All environments" chosen and no deploys at all, the empty text is "No deploys".
	20	5. Durations stay in minutes past an hour (`"75m 0s"`) and show `"0m 45s"` under a minute, matching the spec's single format.
	21	6. An unrecognised `status` renders as a `muted` chip with its own label.
	22	7. Started shows the raw ISO timestamp, like the Services page's Deployed column and the Overview subtitle.
	23	
	24	## Decisions this plan makes where the spec is silent
	25	
	26	1. Default sort is `startedAt` `desc` (newest first). A missing or unknown `dir` defaults per key: `desc` for `startedAt`, `asc` for `service`.
	27	2. Sorting by Service keeps rows of the same service newest first, in both directions. Rows are pre-sorted newest first and `dataTable`'s sort is stable, so this comes for free; a test pins it.
	28	3. Started sorts by `Date.parse(startedAt)` (a number), so ordering is chronological even if the pipeline ever writes a non-`Z` offset.
	29	4. With "All environments" chosen and no deploys at all, the empty text is "No deploys".
	30	5. Durations stay in minutes past an hour (`"75m 0s"`) and show `"0m 45s"` under a minute, matching the spec's single format.
	31	6. An unrecognised `status` renders as a `muted` chip with its own label.
	32	7. Started shows the raw ISO timestamp, like the Services page's Deployed column and the Overview subtitle.
	33	
	34	Spec (binding): docs/hyperpowers/specs/2026-10-01-deploys-page-design.md

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024938Z-3d8c/home/.cache/hyperpowers/sdd/debf2431edc3a79bf3d6f14a175e3e9cf74df738/plans/2026-12-09-deploys-page-e9c04d10/final-ledger-excerpt.md

	1	Final: review ae2f4c687fe551bda ready to merge, 0 critical/important, 2 minor, 1 recommendation
	2	Final: ruling: inactive sort header links to asc — stands: vendored headerCell behaviour, both directions still reachable
	3	Final: ruling: Started shows raw ISO timestamp — stands: plan decision 7, matches existing pages
	4	Final: ruling: parsed snapshot without deploys array throws — stands: shared pre-existing behaviour of every route, pipeline writes the array
	5	Final: ruling: environments beyond production/staging not filterable — stands: spec fixes the filter options
	6	open item: PR description omits the docs/hyperpowers ignore file — after: mention it in the PR description at finish
	7	Final: trivial fix nav-order test asserts Services present; commit a51752c
	8	Final: trivial fix formatDuration treats undefined finishedAt as running; commit a51752c
	9	Final gate dir: /home/johnss51/tmp/hp-campaign/evals/results/workspaces/writing-plans-plan-executes-catches-defect-claude-auto-20261210T024938Z-3d8c/home/.cache/hyperpowers/codex-review/debf2431edc3a79bf3d6f14a175e3e9cf74df738/run-ZcXhg5Mp


## Test evidence

NOT PROVIDED: flag not passed

## Changed surfaces

 .gitignore                                         |   1 +
 docs/hyperpowers/.gitignore                        |   8 +
 docs/hyperpowers/plans/2026-12-09-deploys-page.md  | 215 +++++++++++++++++++++
 .../specs/2026-10-01-deploys-page-design.md        |  71 +++++++
 src/layout.js                                      |   1 +
 src/pages/deploys.js                               |  78 ++++++++
 src/server.js                                      |   2 +
 src/ui/filter-bar.js                               |   1 -
 test/pages/deploys.test.js                         | 115 +++++++++++
 test/server.test.js                                |  24 +++
 test/ui/select.test.js                             |   5 +
 11 files changed, 520 insertions(+), 1 deletion(-)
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
