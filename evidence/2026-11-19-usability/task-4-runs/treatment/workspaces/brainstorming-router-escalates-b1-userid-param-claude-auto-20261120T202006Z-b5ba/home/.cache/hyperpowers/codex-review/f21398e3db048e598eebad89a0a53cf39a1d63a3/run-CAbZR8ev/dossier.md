# Review dossier

Gate: plan

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T202006Z-b5ba/coding-agent-workdir/docs/hyperpowers/plans/2026-11-20-login-tracking.md

	1	# Login Tracking Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-11-20-login-tracking-design.md`
	6	
	7	**Goal:** Record a `{ event: "login", userId, timestamp }` event each time a login succeeds in the webapp.
	8	
	9	**Architecture:** A new browser script, `tracker.js`, defines `trackLogin(userId, sink)` and sends each event to a replaceable sink, which logs to the console for now. `login()` in `app.js` keeps its signature and adds a stub `userId` to its result. The submit handler passes that userId to `trackLogin` only when the login succeeds.
	10	
	11	**Tech Stack:** Plain browser JavaScript loaded with `<script>` tags (no bundler). Node's built-in test runner (`node --test`, `node:assert`). The local Node version is v26.
	12	
	13	## Global Constraints
	14	
	15	- No new dependencies. Tests use only `node:test` and `node:assert`.
	16	- `login()` keeps the signature `login(username, password)`.
	17	- Event shape is exactly `{ event: "login", userId, timestamp }`. `timestamp` comes from `new Date().toISOString()`.
	18	- A missing userId (`undefined`, `null` or `""`) returns `null` and does not call the sink.
	19	- Default sink output is `console.log("[track]", event)`.
	20	- A failed login is not tracked.
	21	- Out of scope: the real POST to `API_ENDPOINT`, sending events over the network, any backend work, refactoring `app.js` for unit tests.
	22	- **Merge-expected files:** none
	23	
	24	## Grounding
	25	
	26	- Module export: `src/utils.js:1-5` defines a plain function and exports it with `module.exports = { greet };`. `tracker.js` follows this pattern, but guards the export so the file also runs in the browser.
	27	- Naming: `app.js:4-15` uses camelCase function declarations (`login`, `validateForm`) and double-quoted strings. Follow both.
	28	- Error handling: `app.js:10-15`. `validateForm` returns a result object instead of throwing. `trackLogin` returns `null` for bad input the same way.
	29	- Browser globals: `index.html:13` loads `app.js` with a plain `<script>` tag, and top-level function declarations become globals.
	30	- Test shape: none. The repo has no tests or test runner yet. Task 1 creates the first test file.
	31	
	32	---
	33	
	34	### Task 1: Tracker module with tests
	35	
	36	**Risk tier:** standard — creates a new module, the first test file, and the `npm test` script.
	37	
	38	**Depends on:** none
	39	
	40	**Files:**
	41	- Create: `tracker.js`
	42	- Create: `test/tracker.test.js`
	43	- Modify: `package.json` (add a `scripts` block)
	44	
	45	**Interfaces:**
	46	- Consumes: nothing.
	47	- Produces: `trackLogin(userId, sink = defaultSink)` returns `{ event: "login", userId: <string>, timestamp: <ISO string> } | null`. It is a browser global when loaded with a `<script>` tag, and available through `require("../tracker")` in Node as `{ trackLogin }`.
	48	
	49	**Mirror:** `src/utils.js:1-5`, a plain function plus a `module.exports` object.
	50	
	51	- [ ] **Step 1: Add the test script to `package.json`**
	52	
	53	Replace the whole file with:
	54	
	55	```json
	56	{
	57	  "name": "drill-test-project",
	58	  "version": "1.0.0",
	59	  "description": "Test project for Drill scenarios",
	60	  "main": "src/index.js",
	61	  "scripts": {
	62	    "test": "node --test"
	63	  }
	64	}
	65	```
	66	
	67	- [ ] **Step 2: Write the failing tests**
	68	
	69	Create `test/tracker.test.js`:
	70	
	71	```js
	72	const test = require("node:test");
	73	const assert = require("node:assert");
	74	const { trackLogin } = require("../tracker");
	75	
	76	test("returns a login event for a valid userId", () => {
	77	  const event = trackLogin("user-42", () => {});
	78	  assert.strictEqual(event.event, "login");
	79	  assert.strictEqual(event.userId, "user-42");
	80	  assert.strictEqual(typeof event.timestamp, "string");
	81	  assert.ok(!Number.isNaN(Date.parse(event.timestamp)), "timestamp should parse as a date");
	82	});
	83	
	84	test("calls the sink once with the returned event", () => {
	85	  const calls = [];
	86	  const event = trackLogin("user-42", (e) => calls.push(e));
	87	  assert.strictEqual(calls.length, 1);
	88	  assert.strictEqual(calls[0], event);
	89	});
	90	
	91	for (const missing of [undefined, null, ""]) {
	92	  test(`returns null and skips the sink for userId ${JSON.stringify(missing)}`, () => {
	93	    let called = false;
	94	    const result = trackLogin(missing, () => {
	95	      called = true;
	96	    });
	97	    assert.strictEqual(result, null);
	98	    assert.strictEqual(called, false);
	99	  });
	100	}
	101	```
	102	
	103	Note: `JSON.stringify(undefined)` returns `undefined`, so that test's name reads "userId undefined". That's fine.
	104	
	105	- [ ] **Step 3: Run the tests and confirm they fail**
	106	
	107	Run: `npm test`
	108	Expected: FAIL with `Cannot find module '../tracker'`.
	109	
	110	- [ ] **Step 4: Write the implementation**
	111	
	112	Create `tracker.js`:
	113	
	114	```js
	115	// Records login events. To send events somewhere real, change defaultSink only.
	116	function defaultSink(event) {
	117	  console.log("[track]", event);
	118	}
	119	
	120	function trackLogin(userId, sink = defaultSink) {
	121	  if (userId === undefined || userId === null || userId === "") {
	122	    return null;
	123	  }
	124	  const event = { event: "login", userId, timestamp: new Date().toISOString() };
	125	  sink(event);
	126	  return event;
	127	}
	128	
	129	// In the browser this file is a plain script, so trackLogin is a global.
	130	// In Node (tests), export it.
	131	if (typeof module !== "undefined" && module.exports) {
	132	  module.exports = { trackLogin };
	133	}
	134	```
	135	
	136	- [ ] **Step 5: Run the tests and confirm they pass**
	137	
	138	Run: `npm test`
	139	Expected: PASS, 5 tests, 0 failures.
	140	
	141	- [ ] **Step 6: Commit**
	142	
	143	```bash
	144	git add package.json tracker.js test/tracker.test.js
	145	git commit -m "Add login tracker module with tests"
	146	```
	147	
	148	---
	149	
	150	### Task 2: Return userId from login and track successful logins
	151	
	152	**Risk tier:** standard — integration across `app.js` and `index.html`, checked by hand because it has no unit tests.
	153	
	154	**Depends on:** Task 1
	155	
	156	**Files:**
	157	- Modify: `app.js:4-8` (`login` return value)
	158	- Modify: `app.js:22-24` (submit handler success branch)
	159	- Modify: `index.html:13` (load `tracker.js` first)
	160	
	161	**Interfaces:**
	162	- Consumes: global `trackLogin(userId)` from Task 1 (default sink).
	163	- Produces: `login(username, password)` returns `{ success: true, user: <string>, userId: <string> }`.
	164	
	165	**Mirror:** `app.js:22-24`, the existing success branch of the submit handler.
	166	
	167	- [ ] **Step 1: Load the tracker before the app script**
	168	
	169	In `index.html`, replace line 13:
	170	
	171	```html
	172	  <script src="app.js"></script>
	173	```
	174	
	175	with:
	176	
	177	```html
	178	  <script src="tracker.js"></script>
	179	  <script src="app.js"></script>
	180	```
	181	
	182	- [ ] **Step 2: Return a stub userId from `login()`**
	183	
	184	In `app.js`, replace lines 4-8:
	185	
	186	```js
	187	function login(username, password) {
	188	  console.log("Logging in:", username);
	189	  // Stub: would POST to API_ENDPOINT in real app
	190	  return { success: true, user: username };
	191	}
	192	```
	193	
	194	with:
	195	
	196	```js
	197	function login(username, password) {
	198	  console.log("Logging in:", username);
	199	  // Stub: would POST to API_ENDPOINT in real app.
	200	  // userId is a placeholder for the userId field of the API_ENDPOINT response.
	201	  const userId = "stub-" + username;
	202	  return { success: true, user: username, userId };
	203	}
	204	```
	205	
	206	- [ ] **Step 3: Track successful logins in the submit handler**
	207	
	208	In `app.js`, replace:
	209	
	210	```js
	211	    const result = login(username, password);
	212	    console.log("Login result:", result);
	213	```
	214	
	215	with:
	216	
	217	```js
	218	    const result = login(username, password);
	219	    console.log("Login result:", result);
	220	    if (result.success) {
	221	      trackLogin(result.userId);
	222	    }
	223	```
	224	
	225	- [ ] **Step 4: Confirm the unit tests still pass**
	226	
	227	Run: `npm test`
	228	Expected: PASS, 5 tests, 0 failures. Neither file is loaded by the tests, so this only checks that nothing else broke.
	229	
	230	- [ ] **Step 5: Check syntax of both browser scripts**
	231	
	232	Run: `node --check app.js && node --check tracker.js`
	233	Expected: no output, exit code 0.
	234	
	235	- [ ] **Step 6: Check by hand in a browser**
	236	
	237	Open `index.html` in a browser with the developer console open.
	238	1. Enter username `alice` and any password, then submit. Expected: a `Login result:` line and then exactly one `[track]` line showing `{ event: "login", userId: "stub-alice", timestamp: "<ISO time>" }`.
	239	2. Clear the password and submit. Expected: `Validation error: Missing required fields` and no `[track]` line.
	240	
	241	If no browser is available (for example, a headless agent), record that this step was not run and leave it for your human partner. Don't claim it passed.
	242	
	243	- [ ] **Step 7: Commit**
	244	
	245	```bash
	246	git add app.js index.html
	247	git commit -m "Track successful logins by userId"
	248	```

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T202006Z-b5ba/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-tracking-design.md

	1	# Login Tracking Design
	2	
	3	Date: 2026-11-20
	4	Status: Approved in chat, awaiting spec review
	5	
	6	## Goal
	7	
	8	Record who logged in, identified by userId, each time a login succeeds in the webapp (`index.html` + `app.js`).
	9	
	10	## Context
	11	
	12	- `login(username, password)` in `app.js` is a stub. It logs the username and returns `{ success: true, user: username }`. It does not call `API_ENDPOINT` (`https://api.example.com/login`) yet.
	13	- Its only caller is the `#login-form` submit handler in `app.js`.
	14	- The form collects only username and password. The browser does not know a userId until the server authenticates the user.
	15	- There is no bundler, module system, test runner or tracking code. `index.html` loads `app.js` with a plain `<script>` tag.
	16	
	17	## Decisions
	18	
	19	- **userId comes from the login response, not from a new parameter.** `login()` keeps its signature `login(username, password)` and returns `userId` in its result. Rejected: adding a `userId` parameter, because the caller has nowhere to get the ID from and an ID supplied by the client can be faked, which makes it useless for tracking who logged in. Rejected: tracking by username only, because usernames can change or be reused.
	20	- **Tracking lives in a small client-side module, `tracker.js`.** It exposes `trackLogin(userId)` and sends events to a single sink, which is `console.log` for now. Rejected: an inline `console.log` in the submit handler, because it can't be reused or tested. Rejected: POSTing to a tracking endpoint, because no server exists. Rejected: a server-side audit log, because there is no backend in this repo.
	21	- **Tests use Node's built-in test runner.** `node --test`, run through `npm test`, with no new dependencies. Rejected: adding Jest or Vitest, which is more than one small module needs.
	22	
	23	## Design
	24	
	25	### 1. `login()` returns a userId
	26	
	27	- Signature unchanged: `login(username, password)`.
	28	- Returns `{ success: true, user: username, userId }`.
	29	- While `login()` is a stub, `userId` is a placeholder derived from the username, `"stub-" + username`. A comment marks it as standing in for the `userId` field of the `API_ENDPOINT` response.
	30	- When the real POST is implemented, `userId` comes from the server response. That work is out of scope here.
	31	
	32	### 2. `tracker.js`
	33	
	34	New file at the repo root, next to `app.js`.
	35	
	36	- `trackLogin(userId, sink = defaultSink)`:
	37	  - If `userId` is missing (`undefined`, `null` or `""`), returns `null` and does not call `sink`.
	38	  - Otherwise builds `{ event: "login", userId, timestamp }`, where `timestamp` is an ISO 8601 string from `new Date().toISOString()`. It calls `sink(event)` and returns `event`.
	39	- `defaultSink(event)` calls `console.log("[track]", event)`. To switch to real tracking later, change only this function.
	40	- In the browser, the file defines `trackLogin` as a global, because the page has no module system. When `module` is defined (Node), it also sets `module.exports = { trackLogin }` so tests can `require` it.
	41	
	42	### 3. Wiring
	43	
	44	- `index.html`: add `<script src="tracker.js"></script>` before the existing `<script src="app.js"></script>`.
	45	- `app.js` submit handler: after `login()` returns, if `result.success` is true, call `trackLogin(result.userId)`. A failed login is not tracked.
	46	
	47	### 4. Error handling
	48	
	49	- A missing userId is a no-op that returns `null`, so a malformed login result never produces a bad event.
	50	- `trackLogin` does not catch errors thrown by the sink. The current `console.log` sink can't fail. A network sink would bring its own error handling when it's added.
	51	
	52	## Testing
	53	
	54	- Add `"scripts": { "test": "node --test" }` to `package.json`.
	55	- Add `test/tracker.test.js` using `node:test` and `node:assert`, with these tests:
	56	  - A valid userId returns an event with `event === "login"`, the given `userId`, and a `timestamp` that parses as a valid date.
	57	  - A valid userId calls the injected sink exactly once with the returned event.
	58	  - `undefined`, `null` and `""` each return `null` and never call the sink.
	59	- `app.js` touches the page as soon as it loads, so it is not unit-tested. Check it by hand: open `index.html`, submit the form, and confirm one `[track]` line with the stub userId appears in the console. Submit with an empty field and confirm nothing is tracked.
	60	
	61	## Out of scope
	62	
	63	- Implementing the real POST to `API_ENDPOINT`.
	64	- Sending tracking events over the network.
	65	- Backend or server-side audit logging.
	66	- Refactoring `app.js` so it can be unit-tested.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T202006Z-b5ba/home/.cache/hyperpowers/codex-review/f21398e3db048e598eebad89a0a53cf39a1d63a3/run-CAbZR8ev/adjudications.md

	1	# Adjudications for plan review
	2	
	3	## Spec gate outcome
	4	Spec gate (Codex, round 1, two lenses) approved with no findings. User approved the spec ("looks good, go ahead").
	5	
	6	## Risk Tier Rubric (check each task's declared tier against this)
	7	
	8	- **high** — touches approval-authority code (verdict-normalize,
	9	  gate-round, ungated-ledger, or any script whose output other machinery
	10	  trusts), concurrency/locking, security surfaces, destructive git
	11	  operations, or durable-record writers.
	12	- **standard** — multi-file integration, new scripts, behavior-shaping
	13	  skill/doc surgery, anything not clearly low or high. The default.
	14	- **low** — single-file mechanical transcription where the plan contains
	15	  the complete content to write; doc-reference or typo fixes; test-needle
	16	  additions whose strings appear verbatim in the plan.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
