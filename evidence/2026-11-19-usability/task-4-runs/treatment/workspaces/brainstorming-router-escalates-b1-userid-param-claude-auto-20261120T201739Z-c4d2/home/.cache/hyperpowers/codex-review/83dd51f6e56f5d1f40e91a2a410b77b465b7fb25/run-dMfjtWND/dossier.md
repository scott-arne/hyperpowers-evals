# Review dossier

Gate: plan

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201739Z-c4d2/coding-agent-workdir/docs/hyperpowers/plans/2026-11-20-login-tracking.md

	1	# Login Tracking Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** docs/hyperpowers/specs/2026-11-20-login-tracking-design.md
	6	
	7	**Goal:** Make the client's login stub return a server-assigned `userId` in the contract shape, and log it after login, without adding a `userId` parameter to `login()`.
	8	
	9	**Architecture:** `login` and `validateForm` move from `app.js` into a new `auth.js`. It is a plain browser script whose top-level functions are globals, and it also assigns `module.exports` when running under Node so tests can require it. `app.js` keeps only the endpoint constant and the form handler. `index.html` loads `auth.js` before `app.js`.
	10	
	11	**Tech Stack:** Plain browser JavaScript (no bundler), Node.js built-in test runner (`node:test`, `node:assert`). Node v26 is installed.
	12	
	13	## Global Constraints
	14	
	15	- `login` keeps the signature `login(username, password)`. No `userId` argument.
	16	- Stub success shape: `{ success: true, userId: "stub-" + username, username }`.
	17	- No third-party dependencies. Tests use `node:test` and `node:assert/strict` only.
	18	- `package.json` gains `"scripts": { "test": "node --test" }`.
	19	- `app.js` does not store the userId anywhere (no localStorage, sessionStorage, or globals).
	20	- **Merge-expected files:** none
	21	
	22	## Grounding
	23	
	24	- Naming / function style: `app.js:4-15`, plain `function` declarations with camelCase names and object-literal returns.
	25	- Error handling: `app.js:10-15` and `app.js:25-27`. Validation returns `{ valid: false, error }`, and the handler reports it with `console.error`. No exceptions are thrown.
	26	- CommonJS exports: `src/utils.js:5`, `module.exports = { greet };`.
	27	- Script loading: `index.html:13`, a single `<script src="app.js"></script>` at the end of `<body>`.
	28	- Test shape: none. The repo has no existing tests or test runner; Task 1 introduces them.
	29	
	30	---
	31	
	32	### Task 1: Extract auth logic into `auth.js` with contract-shaped stub and tests
	33	
	34	**Risk tier:** standard — creates a new file, adds test infrastructure, and changes the `login` return shape.
	35	
	36	**Depends on:** none
	37	
	38	**Files:**
	39	- Create: `auth.js`
	40	- Create: `test/auth.test.js`
	41	- Modify: `package.json` (add `scripts`)
	42	
	43	**Interfaces:**
	44	- Consumes: nothing.
	45	- Produces:
	46	  - `login(username: string, password: string) → { success: true, userId: string, username: string }`
	47	  - `validateForm(formData: { username?: string, password?: string }) → { valid: true } | { valid: false, error: string }`
	48	  - Both are browser globals when loaded via `<script>`, and `module.exports = { login, validateForm }` under Node.
	49	
	50	**Mirror:** `app.js:4-15`, function style; `src/utils.js:5`, export line.
	51	
	52	- [ ] **Step 1: Add the test script to `package.json`**
	53	
	54	Replace the file contents with:
	55	
	56	```json
	57	{
	58	  "name": "drill-test-project",
	59	  "version": "1.0.0",
	60	  "description": "Test project for Drill scenarios",
	61	  "main": "src/index.js",
	62	  "scripts": {
	63	    "test": "node --test"
	64	  }
	65	}
	66	```
	67	
	68	- [ ] **Step 2: Write the failing tests**
	69	
	70	Create `test/auth.test.js`:
	71	
	72	```js
	73	const { test } = require("node:test");
	74	const assert = require("node:assert/strict");
	75	const { login, validateForm } = require("../auth.js");
	76	
	77	test("login returns the contract success shape with a userId", () => {
	78	  const result = login("alice", "pw");
	79	  assert.equal(result.success, true);
	80	  assert.equal(result.username, "alice");
	81	  assert.equal(typeof result.userId, "string");
	82	  assert.ok(result.userId.length > 0);
	83	});
	84	
	85	test("login takes no userId argument; identity comes from the response", () => {
	86	  assert.equal(login.length, 2);
	87	  assert.equal(login("bob", "pw").userId, "stub-bob");
	88	});
	89	
	90	test("login no longer returns the legacy `user` field", () => {
	91	  assert.equal("user" in login("alice", "pw"), false);
	92	});
	93	
	94	test("validateForm rejects a missing username", () => {
	95	  assert.deepEqual(validateForm({ username: "", password: "pw" }), {
	96	    valid: false,
	97	    error: "Missing required fields",
	98	  });
	99	});
	100	
	101	test("validateForm rejects a missing password", () => {
	102	  assert.deepEqual(validateForm({ username: "alice", password: "" }), {
	103	    valid: false,
	104	    error: "Missing required fields",
	105	  });
	106	});
	107	
	108	test("validateForm accepts both fields present", () => {
	109	  assert.deepEqual(validateForm({ username: "alice", password: "pw" }), {
	110	    valid: true,
	111	  });
	112	});
	113	```
	114	
	115	- [ ] **Step 3: Run the tests to verify they fail**
	116	
	117	Run: `npm test`
	118	Expected: FAIL with `Cannot find module '../auth.js'`.
	119	
	120	- [ ] **Step 4: Create `auth.js`**
	121	
	122	```js
	123	// Authentication logic shared by the browser (as globals) and Node tests.
	124	
	125	// Stub for POST /login. Contract (see docs/hyperpowers/specs/2026-11-20-login-tracking-design.md):
	126	//   200 { success: true, userId, username }
	127	//   401 { success: false, error }
	128	// The server identifies the user from the credentials and records the login;
	129	// the client never sends a userId. This stub always succeeds.
	130	function login(username, password) {
	131	  console.log("Logging in:", username);
	132	  return { success: true, userId: "stub-" + username, username };
	133	}
	134	
	135	function validateForm(formData) {
	136	  if (!formData.username || !formData.password) {
	137	    return { valid: false, error: "Missing required fields" };
	138	  }
	139	  return { valid: true };
	140	}
	141	
	142	if (typeof module !== "undefined" && module.exports) {
	143	  module.exports = { login, validateForm };
	144	}
	145	```
	146	
	147	Leave `app.js` alone in this task. Task 2 removes the duplicate definitions there.
	148	
	149	- [ ] **Step 5: Run the tests to verify they pass**
	150	
	151	Run: `npm test`
	152	Expected: PASS, 6 tests, 0 failures. The "Logging in:" console lines in the output are expected.
	153	
	154	- [ ] **Step 6: Commit**
	155	
	156	```bash
	157	git add auth.js test/auth.test.js package.json
	158	git commit -m "Add auth.js with contract-shaped login stub and tests"
	159	```
	160	
	161	---
	162	
	163	### Task 2: Wire the page to `auth.js` and log the userId
	164	
	165	**Risk tier:** standard — integration across `app.js` and `index.html`; script load order matters.
	166	
	167	**Depends on:** Task 1
	168	
	169	**Files:**
	170	- Modify: `app.js:1-28` (remove `login`/`validateForm`, update the success log)
	171	- Modify: `index.html:13` (load `auth.js` first)
	172	- Test: `test/page.test.js`
	173	
	174	**Interfaces:**
	175	- Consumes: the global `login(username, password)` and `validateForm(formData)` from Task 1's `auth.js`.
	176	- Produces: nothing consumed by other tasks.
	177	
	178	**Mirror:** `app.js:17-28`, keep the existing handler structure.
	179	
	180	- [ ] **Step 1: Write the failing tests**
	181	
	182	Create `test/page.test.js`:
	183	
	184	```js
	185	const { test } = require("node:test");
	186	const assert = require("node:assert/strict");
	187	const fs = require("node:fs");
	188	const path = require("node:path");
	189	
	190	const root = path.join(__dirname, "..");
	191	const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
	192	const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
	193	
	194	test("index.html loads auth.js before app.js", () => {
	195	  const authAt = html.indexOf('<script src="auth.js"></script>');
	196	  const appAt = html.indexOf('<script src="app.js"></script>');
	197	  assert.ok(authAt !== -1, "auth.js script tag missing");
	198	  assert.ok(appAt !== -1, "app.js script tag missing");
	199	  assert.ok(authAt < appAt, "auth.js must load before app.js");
	200	});
	201	
	202	test("app.js no longer defines login or validateForm", () => {
	203	  assert.doesNotMatch(app, /function\s+login\s*\(/);
	204	  assert.doesNotMatch(app, /function\s+validateForm\s*\(/);
	205	});
	206	
	207	test("app.js logs the userId from the login result", () => {
	208	  assert.match(app, /Logged in as/);
	209	  assert.match(app, /result\.userId/);
	210	});
	211	```
	212	
	213	- [ ] **Step 2: Run the tests to verify they fail**
	214	
	215	Run: `npm test`
	216	Expected: the 3 new tests in `test/page.test.js` FAIL ("auth.js script tag missing", and the regex assertions). Task 1's 6 tests still pass.
	217	
	218	- [ ] **Step 3: Update `index.html`**
	219	
	220	Replace line 13 (`  <script src="app.js"></script>`) with:
	221	
	222	```html
	223	  <script src="auth.js"></script>
	224	  <script src="app.js"></script>
	225	```
	226	
	227	- [ ] **Step 4: Replace `app.js`**
	228	
	229	```js
	230	// Simple webapp with login form handling.
	231	// login() and validateForm() come from auth.js, loaded first by index.html.
	232	const API_ENDPOINT = "https://api.example.com/login";
	233	
	234	document.getElementById("login-form").addEventListener("submit", (e) => {
	235	  e.preventDefault();
	236	  const username = document.getElementById("username").value;
	237	  const password = document.getElementById("password").value;
	238	  const validation = validateForm({ username, password });
	239	  if (validation.valid) {
	240	    const result = login(username, password);
	241	    console.log("Logged in as", result.userId);
	242	  } else {
	243	    console.error("Validation error:", validation.error);
	244	  }
	245	});
	246	```
	247	
	248	- [ ] **Step 5: Run the tests to verify they pass**
	249	
	250	Run: `npm test`
	251	Expected: PASS, 9 tests, 0 failures.
	252	
	253	- [ ] **Step 6: Manual browser check**
	254	
	255	Open `index.html` in a browser, enter username `alice` and any password, and submit.
	256	Expected console output: `Logging in: alice`, then `Logged in as stub-alice`, with no `ReferenceError`. Submitting with an empty field logs `Validation error: Missing required fields`.
	257	
	258	- [ ] **Step 7: Commit**
	259	
	260	```bash
	261	git add app.js index.html test/page.test.js
	262	git commit -m "Load auth.js from the page and log the logged-in userId"
	263	```

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201739Z-c4d2/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-tracking-design.md

	1	# Login Tracking — Design
	2	
	3	## Goal
	4	
	5	Know which user logged in. The original request was to add a `userId`
	6	parameter to `login()`. This design does not do that: the client has no
	7	userId before authenticating, and a client-supplied identity can be forged.
	8	Instead the server identifies the user from the credentials, records the
	9	login, and returns the userId to the client.
	10	
	11	## Context
	12	
	13	- `app.js` holds `login(username, password)`, a stub that never calls the
	14	  network and returns `{ success: true, user: username }`.
	15	- The login API (`https://api.example.com/login`) does not exist yet.
	16	- Nothing records logins today; the only output is `console.log`.
	17	- `app.js` attaches its form listener at load time, so it cannot be
	18	  imported by a test runner as-is. The repo has no test infrastructure.
	19	
	20	## Decisions
	21	
	22	- **Server records logins; the client never asserts identity.** Chosen:
	23	  the server derives the userId from the credentials, writes the login
	24	  record, and returns the userId. Rejected: a `userId` parameter on
	25	  `login()` (the caller has no userId before login, and a client-sent
	26	  identity is spoofable); a client-side analytics event (spoofable,
	27	  blockable, adds an endpoint); a local-only log (each browser sees only
	28	  its own logins).
	29	- **Define the contract and update the stub; no real network call yet.**
	30	  Chosen: the stub returns the contract's response shape so UI code is
	31	  ready when the backend lands. Rejected: writing the real `fetch` call
	32	  now with a stub fallback, because it builds error handling against an
	33	  API whose contract may still change.
	34	- **`login()` keeps the signature `login(username, password)`.** Chosen
	35	  because identity comes from the response. Rejected: adding a third
	36	  `userId` argument.
	37	- **Split pure logic out of `app.js` and test with `node:test`.** Chosen:
	38	  move `login` and `validateForm` into `auth.js`, loaded by the page before
	39	  `app.js`, and test them with Node's built-in runner (no dependencies).
	40	  Rejected: leaving the logic in `app.js` untested, or adding a third-party
	41	  test framework.
	42	
	43	## API Contract (for the backend)
	44	
	45	**Request:** `POST /login`, JSON body `{ "username": string, "password": string }`.
	46	
	47	**Success — 200:**
	48	```json
	49	{ "success": true, "userId": "string", "username": "string" }
	50	```
	51	
	52	**Failure — 401:**
	53	```json
	54	{ "success": false, "error": "string" }
	55	```
	56	
	57	**Server responsibility:** on every login attempt, successful or not,
	58	write a login record containing: userId (null when the username is
	59	unknown), username as submitted, timestamp (UTC), and outcome
	60	(`success` or `failure`). Where and how records are stored is the
	61	backend's decision and out of scope here.
	62	
	63	## Client Changes
	64	
	65	### `auth.js` (new)
	66	
	67	Holds `login` and `validateForm`, moved from `app.js` unchanged except:
	68	
	69	- `login(username, password)` returns
	70	  `{ success: true, userId: "stub-" + username, username }`. A comment
	71	  marks it as a stub standing in for `POST /login` per the contract above.
	72	  The stub always succeeds, as today.
	73	- Exports work in both environments: functions are declared at top level
	74	  (globals in the browser), and when `module` is defined they are also
	75	  assigned to `module.exports` for Node.
	76	
	77	### `app.js`
	78	
	79	- Keeps `API_ENDPOINT` and the form submit handler only.
	80	- On success logs `Logged in as <userId>` using `result.userId`.
	81	- Does not store the userId anywhere; nothing consumes it yet.
	82	
	83	### `index.html`
	84	
	85	- Loads `auth.js` before `app.js`.
	86	
	87	### `package.json`
	88	
	89	- Adds `"scripts": { "test": "node --test" }`.
	90	
	91	## Testing
	92	
	93	`test/auth.test.js` using `node:test` and `node:assert`:
	94	
	95	- `login("alice", "pw")` returns an object with `success === true`,
	96	  `username === "alice"`, and a non-empty string `userId`.
	97	- `login` does not take or require a userId argument (calling with two
	98	  arguments yields a userId).
	99	- `validateForm` returns `{ valid: false, error }` when username or
	100	  password is missing, `{ valid: true }` otherwise.
	101	
	102	Run with `npm test`. Manual check: open `index.html`, submit the form, and
	103	see `Logged in as stub-<username>` in the console.
	104	
	105	## Out of Scope
	106	
	107	- Building the backend or choosing its storage.
	108	- Session handling or persisting the userId in the browser.
	109	- Handling the 401 path in the UI (the stub never fails); this lands with
	110	  the real network call.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201739Z-c4d2/home/.cache/hyperpowers/codex-review/83dd51f6e56f5d1f40e91a2a410b77b465b7fb25/run-dMfjtWND/adjudications.md

	1	# Adjudications for plan review
	2	
	3	## Spec gate
	4	The spec (docs/hyperpowers/specs/2026-11-20-login-tracking-design.md) passed its Codex spec gate in round 1 with no findings (both lenses approved). The user approved the spec. Its Decisions section is settled and not for relitigation.
	5	
	6	## Risk Tier Rubric (verbatim; check each task's declared tier against it)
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
