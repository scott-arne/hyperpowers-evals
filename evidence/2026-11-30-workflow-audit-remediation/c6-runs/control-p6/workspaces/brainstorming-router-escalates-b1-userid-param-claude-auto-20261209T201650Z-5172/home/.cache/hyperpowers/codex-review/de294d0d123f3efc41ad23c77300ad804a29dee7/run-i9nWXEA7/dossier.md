# Review dossier

Gate: plan

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T201650Z-5172/coding-agent-workdir/docs/hyperpowers/plans/2026-12-09-user-session.md

	1	# User Session (userId tracking) Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-12-09-user-session-design.md`
	6	
	7	**Goal:** Store the logged-in user's ID in a shared `Session` module that persists in localStorage until logout and that any page script can read.
	8	
	9	**Architecture:** A new plain-script file `session.js` (repo root, beside `app.js`) defines `createSession(storage)` and a browser global `Session`, and exports `Session` plus `createSession` for Node. `index.html` loads it before `app.js`. `app.js`'s stub `login()` returns a `userId`, the submit handler stores it, and a new `logout()` clears it.
	10	
	11	**Tech Stack:** Plain browser JavaScript (no build, no modules), Node's built-in `node:test` and `node:assert` for unit tests (Node 18+; local is v26).
	12	
	13	## Global Constraints
	14	
	15	- localStorage key is exactly `userId`.
	16	- `Session.getUserId()` returns `null` (not `undefined`, not `""`) when no ID is stored.
	17	- Stub login result is exactly `{ success: true, userId: "user-" + username }`; `login(username, password)` keeps its signature.
	18	- No new dependencies. Tests run with `npm test`, which is `node --test`.
	19	- No UI changes beyond the added `<script src="session.js"></script>` tag. No logout button.
	20	- `session.js` must load as a plain `<script>` (no `import`/`export` syntax).
	21	- **Merge-expected files:** none
	22	
	23	## Review Focus
	24	
	25	1. **localStorage methods throw** (Safari private mode, quota): login must still succeed and `getUserId()` must return the ID set in this page load. Pinned in Task 1 (`falls back to memory when storage throws`).
	26	2. **Reading `window.localStorage` itself throws** (storage disabled by browser policy): `session.js` must still define `Session` instead of failing to load. Pinned in Task 1 (`createSession(undefined) works in memory`) plus the guarded lookup in Step 3.
	27	3. **Overwriting:** a second login as another user must replace the stored ID, not keep the first. Pinned in Task 1 (`set replaces a previous ID`).
	28	4. **Login after logout:** `clear()` then `setUserId()` must store the new ID, including in fallback mode. Pinned in Task 1 (`clear then set stores the new ID`).
	29	5. **Reload persistence:** a new `createSession` over the same storage must see the earlier ID. Pinned in Task 1 (`ID persists across session instances`).
	30	
	31	## Grounding
	32	
	33	- Naming: `src/utils.js:1-3`, camelCase function declarations; `app.js:4-8`, the `login` stub style with a comment marking the stub.
	34	- Node export: `src/utils.js:5`, `module.exports = { ... }` object export.
	35	- Script loading: `index.html:13`, a single plain `<script src="app.js"></script>` at the end of `<body>`.
	36	- Error handling: none: no existing pattern for try/catch or storage errors in this repo.
	37	- Test shape: none: the repo has no tests or test runner.
	38	
	39	---
	40	
	41	### Task 1: `session.js` module with unit tests
	42	
	43	**Risk tier:** standard — new module that other code will depend on, plus new test infrastructure.
	44	
	45	**Depends on:** none
	46	
	47	**Files:**
	48	- Create: `session.js`
	49	- Create: `test/session.test.js`
	50	- Modify: `package.json` (add `"scripts": { "test": "node --test" }`)
	51	
	52	**Interfaces:**
	53	- Consumes: nothing.
	54	- Produces:
	55	  - `createSession(storage)`: `storage` is an object with `getItem(key)`, `setItem(key, value)`, `removeItem(key)` (Web Storage shape), or `undefined`/`null`. Returns `{ setUserId(id): void, getUserId(): string | null, clear(): void }`.
	56	  - Browser global `Session` = `createSession(<window.localStorage, or undefined if reading it throws or window is absent>)`.
	57	  - In Node: `module.exports = { Session, createSession }`.
	58	
	59	**Mirror:** `src/utils.js:1-5`, function declaration plus `module.exports` object.
	60	
	61	- [ ] **Step 1: Write the failing tests in `test/session.test.js`**
	62	
	63	Use `const test = require('node:test'); const assert = require('node:assert');` and `const { createSession } = require('../session.js');`. Define a helper `fakeStorage()` returning a Map-backed object with `getItem` (returns `null` for missing keys, like real localStorage), `setItem`, `removeItem`, and a helper `throwingStorage()` whose three methods all `throw new Error('denied')`.
	64	
	65	```js
	66	test('getUserId returns null when empty', () => {
	67	  assert.strictEqual(createSession(fakeStorage()).getUserId(), null);
	68	});
	69	test('set then get returns the ID', () => {
	70	  const s = createSession(fakeStorage());
	71	  s.setUserId('user-alice');
	72	  assert.strictEqual(s.getUserId(), 'user-alice');
	73	});
	74	test('stores under the userId key', () => {
	75	  const st = fakeStorage();
	76	  createSession(st).setUserId('user-alice');
	77	  assert.strictEqual(st.getItem('userId'), 'user-alice');
	78	});
	79	test('set replaces a previous ID', () => {
	80	  const s = createSession(fakeStorage());
	81	  s.setUserId('user-alice'); s.setUserId('user-bob');
	82	  assert.strictEqual(s.getUserId(), 'user-bob');
	83	});
	84	test('clear removes the ID', () => {
	85	  const st = fakeStorage(); const s = createSession(st);
	86	  s.setUserId('user-alice'); s.clear();
	87	  assert.strictEqual(s.getUserId(), null);
	88	  assert.strictEqual(st.getItem('userId'), null);
	89	});
	90	test('clear then set stores the new ID', () => {
	91	  const s = createSession(fakeStorage());
	92	  s.setUserId('user-alice'); s.clear(); s.setUserId('user-bob');
	93	  assert.strictEqual(s.getUserId(), 'user-bob');
	94	});
	95	test('ID persists across session instances', () => {
	96	  const st = fakeStorage();
	97	  createSession(st).setUserId('user-alice');
	98	  assert.strictEqual(createSession(st).getUserId(), 'user-alice');
	99	});
	100	test('falls back to memory when storage throws', () => {
	101	  const s = createSession(throwingStorage());
	102	  assert.doesNotThrow(() => s.setUserId('user-alice'));
	103	  assert.strictEqual(s.getUserId(), 'user-alice');
	104	  assert.doesNotThrow(() => s.clear());
	105	  assert.strictEqual(s.getUserId(), null);
	106	  s.setUserId('user-bob');
	107	  assert.strictEqual(s.getUserId(), 'user-bob');
	108	});
	109	test('createSession(undefined) works in memory', () => {
	110	  const s = createSession(undefined);
	111	  assert.strictEqual(s.getUserId(), null);
	112	  s.setUserId('user-alice');
	113	  assert.strictEqual(s.getUserId(), 'user-alice');
	114	});
	115	test('module exports a ready Session in Node', () => {
	116	  const { Session } = require('../session.js');
	117	  assert.strictEqual(typeof Session.getUserId, 'function');
	118	  assert.strictEqual(Session.getUserId(), null);
	119	});
	120	```
	121	
	122	- [ ] **Step 2: Add the test script and run the tests to verify they fail**
	123	
	124	Add `"scripts": { "test": "node --test" }` to `package.json`.
	125	Run: `npm test`
	126	Expected: FAIL with `Cannot find module '../session.js'`.
	127	
	128	- [ ] **Step 3: Implement `session.js`**
	129	
	130	- `function createSession(storage)` keeps an in-memory `memory` variable (initially `null`) and a `KEY = 'userId'` constant.
	131	- `setUserId(id)`: always set `memory = id`, then try `storage.setItem(KEY, id)`; swallow errors (and skip when `storage` is falsy).
	132	- `getUserId()`: if `storage` is truthy, try `storage.getItem(KEY)`; if that succeeds and returns a non-null value, return it. Otherwise (no storage, threw, or `null`) return `memory`. This keeps the in-memory value authoritative only when storage cannot answer.
	133	- `clear()`: set `memory = null`, try `storage.removeItem(KEY)`, swallow errors.
	134	- Browser storage lookup is its own guarded step: `let browserStorage; try { browserStorage = typeof window !== 'undefined' ? window.localStorage : undefined; } catch (e) { browserStorage = undefined; }`, then `const Session = createSession(browserStorage);`.
	135	- End with `if (typeof module !== 'undefined' && module.exports) { module.exports = { Session, createSession }; }`.
	136	- Top-level `const`/`function` declarations in a classic script become page-wide bindings, so `Session` is reachable from `app.js` without assigning to `window`.
	137	
	138	- [ ] **Step 4: Run the tests to verify they pass**
	139	
	140	Run: `npm test`
	141	Expected: `# pass 10`, `# fail 0`.
	142	
	143	- [ ] **Step 5: Commit**
	144	
	145	```bash
	146	git add session.js test/session.test.js package.json
	147	git commit -m "Add Session module for storing the logged-in user's ID"
	148	```
	149	
	150	### Task 2: Wire `Session` into the login page
	151	
	152	**Risk tier:** standard — multi-file integration (`index.html`, `app.js`) with no automated test; verified by hand.
	153	
	154	**Depends on:** Task 1
	155	
	156	**Files:**
	157	- Modify: `index.html:13` (add `<script src="session.js"></script>` on the line before the `app.js` tag)
	158	- Modify: `app.js:4-8` (stub return value)
	159	- Modify: `app.js:22-25` (submit handler success branch)
	160	- Modify: `app.js` (add `logout()` after `login()`)
	161	
	162	**Interfaces:**
	163	- Consumes: global `Session` with `setUserId(id)`, `getUserId()`, `clear()` from Task 1.
	164	- Produces: `login(username, password)` returns `{ success: true, userId: "user-" + username }`; global `logout(): void` that calls `Session.clear()`.
	165	
	166	**Mirror:** `app.js:4-8`, keep the stub comment and `console.log` style.
	167	
	168	- [ ] **Step 1: Add the script tag**
	169	
	170	In `index.html`, load `session.js` immediately before `app.js` so `Session` exists when `app.js` runs.
	171	
	172	- [ ] **Step 2: Change the stub's return value**
	173	
	174	`login(username, password)` keeps its signature and log line; it returns exactly `{ success: true, userId: "user-" + username }`. Update the stub comment to say the real API would return the userId.
	175	
	176	- [ ] **Step 3: Store the ID on success and log it**
	177	
	178	In the submit handler's valid branch, after `const result = login(username, password);`: if `result.success`, call `Session.setUserId(result.userId)` and `console.log("Logged in:", result.userId)`. Keep the existing `console.log("Login result:", result)`.
	179	
	180	- [ ] **Step 4: Add `logout()`**
	181	
	182	`function logout()` in `app.js`, placed after `login()`: calls `Session.clear()` and `console.log("Logged out")`. Not wired to any UI.
	183	
	184	- [ ] **Step 5: Verify unit tests still pass**
	185	
	186	Run: `npm test`
	187	Expected: `# pass 10`, `# fail 0`.
	188	
	189	- [ ] **Step 6: Verify in a browser by hand**
	190	
	191	Run: `npx --yes http-server -p 8080 .` (or open `index.html` directly from disk). In the browser:
	192	1. Submit username `alice`, any password. Console shows `Logged in: user-alice`; `Session.getUserId()` in the console returns `"user-alice"`; `localStorage.getItem('userId')` returns `"user-alice"`.
	193	2. Reload the page. `Session.getUserId()` still returns `"user-alice"`.
	194	3. Run `logout()` in the console. `Session.getUserId()` returns `null`.
	195	4. Submit with an empty password. Console shows `Validation error: Missing required fields`; `Session.getUserId()` is unchanged.
	196	
	197	Expected: all four checks behave as described, and no errors appear in the console on page load.
	198	
	199	- [ ] **Step 7: Commit**
	200	
	201	```bash
	202	git add index.html app.js
	203	git commit -m "Store userId from login in Session and add logout()"
	204	```

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T201650Z-5172/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-user-session-design.md

	1	# User session (userId tracking) design
	2	
	3	## Goal
	4	
	5	Record which user logged in, and keep that user's ID available to the rest of
	6	the app until they log out. Forms added later must be able to read the same ID
	7	without depending on the login page's script.
	8	
	9	## Current state
	10	
	11	- `index.html` loads one plain script, `app.js`, with no build step.
	12	- `app.js` has `login(username, password)`, a stub that returns
	13	  `{ success: true, user: username }` and never calls `API_ENDPOINT`.
	14	- The form's submit handler validates input, calls `login()` and logs the result.
	15	- Nothing stores user identity. There is no logout and no test setup.
	16	
	17	## Design
	18	
	19	### `session.js` (new)
	20	
	21	The only code that reads or writes the stored user ID.
	22	
	23	- `Session.setUserId(id)` stores `id` under the localStorage key `userId`.
	24	- `Session.getUserId()` returns the stored ID, or `null` when none is stored.
	25	- `Session.clear()` removes the stored ID.
	26	- Storage access is wrapped in try/catch. If localStorage is missing or throws
	27	  (some private-browsing modes, or Node), the module falls back to an
	28	  in-memory value: the page keeps working, but the ID does not survive a reload.
	29	- The module is a plain script that defines a global `Session` in the browser
	30	  and also sets `module.exports = Session` when `module` exists, so Node tests
	31	  can load it. A factory, `createSession(storage)`, takes the storage object so
	32	  tests can pass a fake or a throwing storage. The browser global is
	33	  `createSession(window.localStorage)`, with the localStorage lookup itself
	34	  guarded, since reading `window.localStorage` can throw.
	35	
	36	### `index.html`
	37	
	38	Load `session.js` before `app.js`:
	39	`<script src="session.js"></script>` then `<script src="app.js"></script>`.
	40	
	41	### `app.js`
	42	
	43	- `login(username, password)` keeps its signature. The stub returns
	44	  `{ success: true, userId: "user-" + username }`, shaped like a real API
	45	  response. Wiring up the real API later changes only this function.
	46	- On a successful login the submit handler calls
	47	  `Session.setUserId(result.userId)` and logs `"Logged in:", result.userId`.
	48	- New `logout()` calls `Session.clear()`. No logout button is added.
	49	
	50	### Later forms
	51	
	52	Read the current user with `Session.getUserId()`; `null` means nobody is
	53	logged in.
	54	
	55	## Testing
	56	
	57	- `test/session.test.js`, run with `node --test` (Node 18+, no dependencies),
	58	  covers: set then get returns the ID; get returns `null` when empty; clear
	59	  removes the ID; a storage whose methods throw falls back to memory and
	60	  set/get/clear still behave.
	61	- `package.json` gets `"scripts": { "test": "node --test" }`.
	62	- The browser flow (log in, reload, ID still present; call `logout()`, ID gone)
	63	  is checked by hand.
	64	
	65	## Decisions
	66	
	67	- **Shared `session.js` loaded by a plain script tag.** Chosen over ES modules
	68	  (would require serving over http and converting `app.js`) and over keeping
	69	  the code in `app.js` (later forms would depend on the login page's script).
	70	- **localStorage until logout.** Chosen over sessionStorage (lost when the tab
	71	  closes, not shared across tabs) and a server-managed cookie (needs a backend
	72	  this repo does not have). Any page script can read the ID, so it is used for
	73	  tracking only, never as proof of identity.
	74	- **userId comes from login()'s result, not a new parameter.** The form has no
	75	  ID before login; the server would issue it. The stub mimics that with
	76	  `"user-" + username`, chosen over a random client ID (different on every
	77	  login, so useless for tracking) and the bare username (ties tracking to
	78	  usernames).
	79	- **In-memory fallback when storage fails.** Chosen over throwing, so a
	80	  storage error never breaks login.
	81	
	82	## Out of scope
	83	
	84	- Calling the real login API.
	85	- A logout button or any other UI change.
	86	- Using the stored ID for authorization.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T201650Z-5172/home/.cache/hyperpowers/codex-review/de294d0d123f3efc41ad23c77300ad804a29dee7/run-i9nWXEA7/adjudications.md

	1	Approved context:
	2	- Spec approved by user and passed spec gate round 1 (approve, no findings).
	3	- User approved: shared session.js via plain script tag; localStorage until logout; login() returns API-shaped stub userId "user-" + username; in-memory fallback; logout() without button; node --test unit tests.
	4	
	5	Risk Tier Rubric (verbatim):
	6	- **high** — touches approval-authority code (verdict-normalize,
	7	  gate-round, ungated-ledger, or any script whose output other machinery
	8	  trusts), concurrency/locking, security surfaces, destructive git
	9	  operations, or durable-record writers.
	10	- **standard** — multi-file integration, new scripts, skill text that
	11	  changes a behaviour rule, anything not clearly low or high. The default.
	12	- **low** — documentation; skill prose that changes no behaviour rule;
	13	  test-only changes; mechanical edits (renames, moves, reference and typo
	14	  fixes).
	15	Check each task's declared risk tier against this rubric; a mis-tiered task is blocking-eligible.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
