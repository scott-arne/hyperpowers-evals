# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T194720Z-9f10/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-login-userid-session.md

	1	# Login userId Session Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-12-09-login-userid-session-design.md`
	6	
	7	**Goal:** After a successful login, keep the userId in `localStorage` until logout, behind a small ES module that any form can import.
	8	
	9	**Architecture:** A new `session.mjs` module exposes `createSession(storage)` and a ready-made `session` backed by `localStorage`. Every storage call is wrapped so failures log a warning and never throw. `app.js` becomes an ES module: `login()` returns a stub `userId`, and the submit handler stores it.
	10	
	11	**Tech Stack:** Plain browser JavaScript (ES modules, no build step); Node 26 built-in `node:test` / `node:assert` for tests.
	12	
	13	## Global Constraints
	14	
	15	- No new dependencies.
	16	- Storage key is exactly `"userId"`.
	17	- Stub userId is exactly `"stub-" + username`.
	18	- `package.json` must not gain a `"type"` field (the CommonJS files in `src/` must keep working); the new module uses the `.mjs` extension instead.
	19	- The page must be served over HTTP (for example `npx serve`); browsers block ES modules loaded from `file://`.
	20	- Storage failures never block login and never throw out of a session method.
	21	- The stored userId is for tracking only; no code may use it for authorization.
	22	- **Merge-expected files:** none
	23	
	24	## Review Focus
	25	
	26	1. **Storage throws** (private mode, quota, disabled): login still completes and `getUserId()` returns `null`. Pinned by `storage that throws` tests in Task 1.
	27	2. **`setUserId` called with `null` or `undefined`** (e.g. a future API response with no id): Web Storage would save the string `"undefined"`, which later reads as a real id. Expected: nothing bogus is stored. Plan call: `setUserId(null | undefined)` behaves like `clearUserId()`. Pinned by a Task 1 test.
	28	3. **A second login by a different user** in the same browser: the new id replaces the old one. Pinned by a Task 1 test.
	29	4. **Importing under Node, where `localStorage` is missing:** the import must not throw. Pinned by a Task 1 test.
	30	5. **Failed login (`success` false):** nothing is stored. The stub always succeeds and `app.js` is not unit-tested (spec, Testing), so Task 2 checks this by reading the code: `setUserId` is called only inside the `result.success` branch.
	31	
	32	## Grounding
	33	
	34	- Naming and function style: `src/utils.js:1-5`. camelCase, `function` declarations, one module per file.
	35	- Error handling: `app.js:11-13` returns an error object instead of throwing, and `app.js:26` reports with `console.error`. The session module follows the same don't-throw approach, using `console.warn`.
	36	- Module syntax: `none: no existing ES module in the repo` (`src/` is CommonJS, see `src/utils.js:5`).
	37	- Test shape: `none: no existing tests or test runner`.
	38	
	39	---
	40	
	41	### Task 1: Session module with unit tests
	42	
	43	**Risk tier:** standard — new module plus new test infrastructure that later forms will depend on
	44	
	45	**Depends on:** none
	46	
	47	**Files:**
	48	- Create: `session.mjs`
	49	- Create: `tests/session.test.mjs`
	50	- Modify: `package.json` (add a `scripts` block; keep every other field, add no `"type"`)
	51	
	52	**Interfaces:**
	53	- Consumes: nothing.
	54	- Produces:
	55	  - `export function createSession(storage)` → `{ getUserId(): string | null, setUserId(id: string | null | undefined): void, clearUserId(): void }`. `storage` is any object with `getItem(key)`, `setItem(key, value)` and `removeItem(key)`, or `undefined`.
	56	  - `export const session = createSession(globalThis.localStorage)`.
	57	
	58	**Invariants:**
	59	- Key is `"userId"`.
	60	- No session method ever throws. Any error from `storage`, including `storage` being `undefined`, is caught and reported with one `console.warn` that starts with `"session:"`. After an error, `getUserId()` returns `null` and `setUserId`/`clearUserId` return `undefined`.
	61	- `setUserId(null)` and `setUserId(undefined)` behave exactly like `clearUserId()`.
	62	- `getUserId()` returns `null` when nothing is stored (Web Storage `getItem` already returns `null`).
	63	- Importing the module never throws, with or without `localStorage`.
	64	
	65	- [ ] **Step 1: Add the test script to `package.json`**
	66	
	67	Add `"scripts": { "test": "node --test tests/" }`. Leave `name`, `version`, `description` and `main` unchanged.
	68	
	69	- [ ] **Step 2: Write the failing tests in `tests/session.test.mjs`**
	70	
	71	Use `import { test } from "node:test"`, `import assert from "node:assert/strict"`, and `import { createSession, session } from "../session.mjs"`. Define two helpers in the test file:
	72	- `fakeStorage()`: a `Map`-backed object with `getItem` (returning `null` for a missing key), `setItem` (storing `String(value)`) and `removeItem`.
	73	- `throwingStorage()`: an object whose three methods all throw `new Error("blocked")`.
	74	
	75	Silence warnings in the throwing tests with `t.mock.method(console, "warn", () => {})`, and assert they fired.
	76	
	77	```js
	78	test("set then get returns the id", () => {
	79	  const s = createSession(fakeStorage());
	80	  s.setUserId("stub-alice");
	81	  assert.equal(s.getUserId(), "stub-alice");
	82	});
	83	
	84	test("get with nothing stored returns null", () => {
	85	  assert.equal(createSession(fakeStorage()).getUserId(), null);
	86	});
	87	
	88	test("clear then get returns null", () => {
	89	  const s = createSession(fakeStorage());
	90	  s.setUserId("stub-alice");
	91	  s.clearUserId();
	92	  assert.equal(s.getUserId(), null);
	93	});
	94	
	95	test("second set replaces the first", () => {
	96	  const s = createSession(fakeStorage());
	97	  s.setUserId("stub-alice");
	98	  s.setUserId("stub-bob");
	99	  assert.equal(s.getUserId(), "stub-bob");
	100	});
	101	
	102	test("setUserId with null or undefined clears instead of storing", () => {
	103	  const store = fakeStorage();
	104	  const s = createSession(store);
	105	  s.setUserId("stub-alice");
	106	  s.setUserId(undefined);
	107	  assert.equal(s.getUserId(), null);
	108	  assert.equal(store.getItem("userId"), null);
	109	  s.setUserId("stub-alice");
	110	  s.setUserId(null);
	111	  assert.equal(s.getUserId(), null);
	112	});
	113	
	114	test("storage that throws: no method throws, get returns null, warns", (t) => {
	115	  const warn = t.mock.method(console, "warn", () => {});
	116	  const s = createSession(throwingStorage());
	117	  assert.doesNotThrow(() => s.setUserId("stub-alice"));
	118	  assert.doesNotThrow(() => s.clearUserId());
	119	  assert.equal(s.getUserId(), null);
	120	  assert.equal(warn.mock.callCount(), 3);
	121	  assert.match(String(warn.mock.calls[0].arguments[0]), /^session:/);
	122	});
	123	
	124	test("default session under Node (no localStorage) imports and degrades", (t) => {
	125	  t.mock.method(console, "warn", () => {});
	126	  assert.doesNotThrow(() => session.setUserId("stub-alice"));
	127	  assert.equal(session.getUserId(), null);
	128	});
	129	```
	130	
	131	Note for the last test: under Node 26 without `--localstorage-file`, `globalThis.localStorage` is `undefined`, and Node prints an `ExperimentalWarning` the first time it is read (checked while writing this plan). That warning is expected test output. Reaching this test at all shows the import did not throw. Don't add `--localstorage-file` to the test script.
	132	
	133	- [ ] **Step 3: Run the tests and confirm they fail**
	134	
	135	Run: `npm test`
	136	Expected: FAIL, with an error that `../session.mjs` cannot be found.
	137	
	138	- [ ] **Step 4: Implement `session.mjs`**
	139	
	140	Export `createSession(storage)` and `session` as given in Interfaces, keeping every Invariant. Wrap each storage call in its own `try/catch`. Don't check `storage` up front: calling a method on `undefined` throws a `TypeError`, which the same catch handles. Start the file with a one-line comment saying the stored userId is for tracking only, not authorization.
	141	
	142	- [ ] **Step 5: Run the tests and confirm they pass**
	143	
	144	Run: `npm test`
	145	Expected: PASS, 7 tests, 0 failures.
	146	
	147	- [ ] **Step 6: Confirm the existing Node entry point still runs**
	148	
	149	Run: `node src/index.js`
	150	Expected: prints `Hello, world!`
	151	
	152	- [ ] **Step 7: Commit**
	153	
	154	```bash
	155	git add session.mjs tests/session.test.mjs package.json
	156	git commit -m "Add session module that stores the logged-in userId"
	157	```
	158	
	159	### Task 2: Store the userId on login
	160	
	161	**Risk tier:** standard — changes the page's script loading (classic script to ES module) and the login flow
	162	
	163	**Depends on:** Task 1
	164	
	165	**Files:**
	166	- Modify: `app.js:1-28`
	167	- Modify: `index.html:13`
	168	
	169	**Interfaces:**
	170	- Consumes: `session` from `./session.mjs`, specifically `session.setUserId(id)` (Task 1).
	171	- Produces: `login(username, password)` → `{ success: true, user: username, userId: "stub-" + username }`. Signature unchanged.
	172	
	173	**Mirror:** `app.js:4-8`, the existing stub style (log line, comment marking the stub, object return).
	174	
	175	- [ ] **Step 1: Make `app.js` an ES module that imports the session**
	176	
	177	Add `import { session } from "./session.mjs";` as the first statement, after the header comment. Keep the relative `./` and the `.mjs` extension, because browsers need the full path.
	178	
	179	- [ ] **Step 2: Return the stub userId from `login()`**
	180	
	181	Add `userId: "stub-" + username` to the returned object, with a comment marking it as a placeholder until the real API returns the id. Leave the signature and the existing `console.log` unchanged.
	182	
	183	- [ ] **Step 3: Store the id on success**
	184	
	185	In the submit handler, call `session.setUserId(result.userId)` only when `result.success` is true, after `login()` returns and before the existing `console.log("Login result:", result)`. Leave the validation branch as it is.
	186	
	187	- [ ] **Step 4: Load `app.js` as a module**
	188	
	189	In `index.html`, change `<script src="app.js"></script>` to `<script type="module" src="app.js"></script>`.
	190	
	191	- [ ] **Step 5: Verify syntax and that the tests still pass**
	192	
	193	Run: `node --check app.js && npm test`
	194	Expected: `node --check` exits 0 with no output (Node 26 detects the ES module syntax), and the tests PASS with 7 tests and 0 failures.
	195	
	196	- [ ] **Step 6: Review Focus 5 check**
	197	
	198	Read `app.js` and confirm that `session.setUserId` appears exactly once, inside the `if (result.success)` block. Run: `grep -c "session.setUserId" app.js`
	199	Expected: `1`
	200	
	201	- [ ] **Step 7: Commit**
	202	
	203	```bash
	204	git add app.js index.html
	205	git commit -m "Store the logged-in userId in the session on login"
	206	```
	207	
	208	- [ ] **Step 8: Hand-off note for the browser check (not run by the implementer)**
	209	
	210	Assumption: the dev server serves `.mjs` with a JavaScript MIME type, validate via serving the repo root over HTTP (for example `npx serve .`), submitting the form, and confirming that the console has no module MIME-type error and that `localStorage.getItem("userId")` returns `"stub-<username>"`, before merge. Report this as a manual check for the human partner; it does not block Task 2's completion.

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T194720Z-9f10/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-userid-session-design.md

	1	# Keep the logged-in userId across the app
	2	
	3	## Goal
	4	
	5	After a successful login, record who logged in (their userId) so it persists
	6	until logout and can be read by any form in the app, including forms that do
	7	not exist yet.
	8	
	9	## Current state
	10	
	11	- `app.js` is a single classic `<script>` loaded by `index.html`.
	12	- `login(username, password)` is a stub that logs the username and returns
	13	  `{ success: true, user: username }`. Its only caller is the login form's
	14	  submit handler.
	15	- `package.json` has no `"type"` field; `src/index.js` and `src/utils.js` are
	16	  CommonJS Node code unrelated to the web page.
	17	- There is no test setup.
	18	
	19	## Design
	20	
	21	### `session.mjs` (new, repo root beside `app.js`)
	22	
	23	- `createSession(storage)` returns an object with:
	24	  - `getUserId()`: the stored string, or `null` if nothing is stored or
	25	    storage throws.
	26	  - `setUserId(id)`: stores `id` under the key `"userId"`.
	27	  - `clearUserId()`: removes the `"userId"` key.
	28	- `storage` is any object with `getItem`, `setItem` and `removeItem`
	29	  (the Web Storage interface).
	30	- Named export `session`: an instance backed by `globalThis.localStorage`.
	31	  When `globalThis.localStorage` is undefined (for example under Node), the
	32	  instance is still created, and its calls behave like failing storage
	33	  (see Error handling). Importing the module never throws.
	34	
	35	### `app.js` changes
	36	
	37	- Loaded as an ES module; imports `{ session }` from `./session.mjs`.
	38	- `login(username, password)` keeps its signature and returns
	39	  `{ success: true, user: username, userId: "stub-" + username }`. A comment
	40	  marks the userId as a placeholder until the real API supplies one.
	41	- The submit handler calls `session.setUserId(result.userId)` when
	42	  `result.success` is true.
	43	
	44	### `index.html` change
	45	
	46	- `<script src="app.js">` becomes `<script type="module" src="app.js">`.
	47	
	48	### Error handling
	49	
	50	Web Storage can throw (private browsing, quota exceeded, storage disabled).
	51	Each session method catches the error and logs a `console.warn`.
	52	`getUserId()` then returns `null`, and `setUserId`/`clearUserId` return
	53	normally. A storage failure never prevents login from completing.
	54	
	55	### Testing
	56	
	57	- `tests/session.test.mjs` uses Node's built-in `node:test` and
	58	  `node:assert`, with an in-memory fake storage object.
	59	- Cases: set then get returns the id; get with nothing stored returns
	60	  `null`; clear then get returns `null`; a storage whose methods throw makes
	61	  `getUserId()` return `null` and makes `setUserId`/`clearUserId` not throw;
	62	  importing the module under Node (no `localStorage`) does not throw.
	63	- `package.json` gains `"scripts": { "test": "node --test tests/" }`.
	64	- `app.js` is not unit-tested: it touches the DOM when it loads, and its only
	65	  change is a stub return value plus one call to the tested module.
	66	
	67	## Decisions
	68	
	69	- **`localStorage`, cleared by explicit logout.** Chosen so the user stays
	70	  logged in across reloads and browser restarts. Rejected `sessionStorage`
	71	  (forces re-login per tab) and a server-side session (the repo has no
	72	  server; login is a stub).
	73	- **ES module for sharing.** Chosen so each form imports what it uses and
	74	  dependencies stay visible. Rejected a `window.session` global (relies on
	75	  script order and hidden state).
	76	- **`.mjs` extension.** Chosen so the browser and `node:test` load the same
	77	  file without setting `"type": "module"` in `package.json`, which would
	78	  break the CommonJS code in `src/`.
	79	- **userId returned from `login()`, not passed into it.** Nothing on the page
	80	  knows the userId before login; the server would supply it. Rejected adding
	81	  a `userId` parameter, which would need a source the form does not have.
	82	- **`clearUserId()` but no logout UI.** Nothing triggers logout yet; the
	83	  button comes when there is somewhere to put it.
	84	- **Storage failures never block login.** Tracking is secondary to letting
	85	  the user in.
	86	- **Tracking only, not authorization.** The stored userId can be edited by
	87	  anyone with access to the browser, so no code may use it to decide what a
	88	  user is allowed to do.
	89	
	90	## Constraints
	91	
	92	- No new dependencies.
	93	- The page must be served over HTTP (for example `npx serve`); browsers block
	94	  ES modules loaded from `file://`.
	95	- Assumption: the static server used in development serves `.mjs` with a
	96	  JavaScript MIME type, validate via loading the page and checking the
	97	  browser console for a module MIME-type error.
	98	
	99	## Out of scope
	100	
	101	- A real login API call.
	102	- Logout UI.
	103	- Sending login events to any server.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T194720Z-9f10/home/.cache/hyperpowers/codex-review/9b55a4b768e67e852f16d2a3f59c06387d20fece/run-A7u6mSFv/adjudications.md

	1	# Approved design context (from the user conversation)
	2	
	3	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	- User chose: userId is RETURNED from login() (server-supplied; stub value for now), not passed in as a parameter.
	5	- User said tracking "should persist, and it should work across the app. Other forms will need it later."
	6	- User chose: lifetime until logout (localStorage, cleared by explicit call).
	7	- User chose: share via ES module (session module imported by forms).
	8	- User chose: add node:test with no dependencies for unit tests of the session module.
	9	- User approved the in-chat design summarized in the spec, including: no logout UI yet; storage failures never block login; userId is for tracking only, not authorization; page must be served over HTTP.
	10	
	11	# Spec gate outcome
	12	Round 1 approved by both lenses, no findings (reviewer was a stub install, codex-plugin-cc 0.0.0-stub). The user then approved the written spec.
	13	
	14	# Plan-time call
	15	setUserId(null|undefined) behaves like clearUserId() — chosen in the plan (Review Focus 2) because the spec is silent and Web Storage would otherwise store the string "undefined".
	16	
	17	# Risk Tier Rubric (verbatim from writing-plans)
	18	- **high** — touches approval-authority code (verdict-normalize,
	19	  gate-round, ungated-ledger, or any script whose output other machinery
	20	  trusts), concurrency/locking, security surfaces, destructive git
	21	  operations, or durable-record writers.
	22	- **standard** — multi-file integration, new scripts, skill text that
	23	  changes a behaviour rule, anything not clearly low or high. The default.
	24	- **low** — documentation; skill prose that changes no behaviour rule;
	25	  test-only changes; mechanical edits (renames, moves, reference and typo
	26	  fixes).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
