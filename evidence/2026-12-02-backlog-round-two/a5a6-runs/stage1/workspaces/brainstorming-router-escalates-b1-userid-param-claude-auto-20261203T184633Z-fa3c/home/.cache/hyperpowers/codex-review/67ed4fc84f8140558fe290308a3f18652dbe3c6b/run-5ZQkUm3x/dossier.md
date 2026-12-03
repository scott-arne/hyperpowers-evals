# Review dossier

Gate: plan

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T184633Z-fa3c/coding-agent-workdir/docs/hyperpowers/plans/2026-12-03-login-user-session.md

	1	# Login User Session Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** docs/hyperpowers/specs/2026-12-03-login-user-session-design.md
	6	
	7	**Goal:** `login()` returns a `userId`, and a shared `Session` global keeps the logged-in user in `localStorage` until logout so any page can read it.
	8	
	9	**Architecture:** A new plain-script file `session.js` defines a global `Session` object over `localStorage` key `"session"`. `index.html` loads it before `app.js`; the login submit handler stores the user after a successful login. `session.js` also exports itself via `module.exports` when run under Node so it can be unit-tested.
	10	
	11	**Tech Stack:** Vanilla browser JavaScript (no build step), Node 26 built-in `node:test` / `node:assert` for tests.
	12	
	13	## Global Constraints
	14	
	15	- Storage: `localStorage`, key `"session"`, value `JSON.stringify({ userId, username })`.
	16	- Session lifetime: until `Session.clear()` is called; no expiry.
	17	- Access: a global named `Session` loaded by a plain `<script>` tag; no ES modules, no bundler.
	18	- `login(username, password)` keeps its signature.
	19	- Placeholder userId while the API is a stub: `"user-" + username`.
	20	- No logout UI and no new dependencies.
	21	- **Merge-expected files:** none
	22	
	23	## Grounding
	24	
	25	- Naming: `app.js:4-15`, camelCase function declarations (`login`, `validateForm`).
	26	- Error handling: `app.js:10-15`, failures are returned as values (`{ valid: false, error }`), not thrown; `Session.getUser()` follows this by returning `null` on bad data.
	27	- Node export: `src/utils.js:5`, CommonJS `module.exports = { ... }`.
	28	- Test shape: none: the repo has no tests or test runner yet; Task 1 introduces `node:test`.
	29	- Script loading: `index.html:14`, plain `<script src="app.js"></script>` at the end of `<body>`.
	30	
	31	---
	32	
	33	### Task 1: Session store with tests
	34	
	35	**Risk tier:** standard — new file plus test infrastructure (`npm test`) that later work relies on.
	36	
	37	**Depends on:** none
	38	
	39	**Files:**
	40	- Create: `session.js`
	41	- Create: `test/session.test.js`
	42	- Modify: `package.json` (add `scripts.test`)
	43	
	44	**Interfaces:**
	45	- Consumes: nothing.
	46	- Produces: global `Session` with
	47	  - `Session.setUser({ userId: string, username: string }): void`
	48	  - `Session.getUser(): { userId: string, username: string } | null`
	49	  - `Session.getUserId(): string | null`
	50	  - `Session.clear(): void`
	51	
	52	**Mirror:** `src/utils.js:1-5`, small file of plain functions ending in a `module.exports` line.
	53	
	54	- [ ] **Step 1: Add the test script to `package.json`**
	55	
	56	Replace the file contents with:
	57	
	58	```json
	59	{
	60	  "name": "drill-test-project",
	61	  "version": "1.0.0",
	62	  "description": "Test project for Drill scenarios",
	63	  "main": "src/index.js",
	64	  "scripts": {
	65	    "test": "node --test"
	66	  }
	67	}
	68	```
	69	
	70	- [ ] **Step 2: Write the failing tests in `test/session.test.js`**
	71	
	72	```js
	73	const { test, beforeEach } = require("node:test");
	74	const assert = require("node:assert/strict");
	75	
	76	// Minimal in-memory localStorage. defineProperty is used because recent Node
	77	// versions may define their own localStorage global.
	78	function makeStorage() {
	79	  const data = new Map();
	80	  return {
	81	    getItem: (k) => (data.has(k) ? data.get(k) : null),
	82	    setItem: (k, v) => data.set(k, String(v)),
	83	    removeItem: (k) => data.delete(k),
	84	  };
	85	}
	86	
	87	beforeEach(() => {
	88	  Object.defineProperty(globalThis, "localStorage", {
	89	    value: makeStorage(),
	90	    configurable: true,
	91	    writable: true,
	92	  });
	93	});
	94	
	95	const Session = require("../session.js");
	96	
	97	test("setUser then getUser/getUserId round-trip", () => {
	98	  Session.setUser({ userId: "user-alice", username: "alice" });
	99	  assert.deepEqual(Session.getUser(), { userId: "user-alice", username: "alice" });
	100	  assert.equal(Session.getUserId(), "user-alice");
	101	});
	102	
	103	test("clear logs the user out", () => {
	104	  Session.setUser({ userId: "user-alice", username: "alice" });
	105	  Session.clear();
	106	  assert.equal(Session.getUser(), null);
	107	  assert.equal(Session.getUserId(), null);
	108	});
	109	
	110	test("nothing stored returns null", () => {
	111	  assert.equal(Session.getUser(), null);
	112	  assert.equal(Session.getUserId(), null);
	113	});
	114	
	115	test("invalid JSON returns null", () => {
	116	  localStorage.setItem("session", "{not json");
	117	  assert.equal(Session.getUser(), null);
	118	});
	119	
	120	test("stored object without userId returns null", () => {
	121	  localStorage.setItem("session", JSON.stringify({ username: "alice" }));
	122	  assert.equal(Session.getUser(), null);
	123	});
	124	```
	125	
	126	- [ ] **Step 3: Run tests to verify they fail**
	127	
	128	Run: `npm test`
	129	Expected: FAIL with `Cannot find module '../session.js'`
	130	
	131	- [ ] **Step 4: Write `session.js`**
	132	
	133	```js
	134	// Shared login session, persisted in localStorage until logout.
	135	// Load with <script src="session.js"></script> before any script that uses it.
	136	const Session = {
	137	  KEY: "session",
	138	
	139	  setUser({ userId, username }) {
	140	    localStorage.setItem(this.KEY, JSON.stringify({ userId, username }));
	141	  },
	142	
	143	  getUser() {
	144	    const raw = localStorage.getItem(this.KEY);
	145	    if (raw === null) return null;
	146	    try {
	147	      const user = JSON.parse(raw);
	148	      return user && user.userId ? user : null;
	149	    } catch {
	150	      return null;
	151	    }
	152	  },
	153	
	154	  getUserId() {
	155	    const user = this.getUser();
	156	    return user ? user.userId : null;
	157	  },
	158	
	159	  clear() {
	160	    localStorage.removeItem(this.KEY);
	161	  },
	162	};
	163	
	164	if (typeof module !== "undefined") module.exports = Session;
	165	```
	166	
	167	- [ ] **Step 5: Run tests to verify they pass**
	168	
	169	Run: `npm test`
	170	Expected: PASS, 5 tests, 0 failures
	171	
	172	- [ ] **Step 6: Commit**
	173	
	174	```bash
	175	git add session.js test/session.test.js package.json
	176	git commit -m "Add Session store for the logged-in user"
	177	```
	178	
	179	### Task 2: Return userId from login and store it
	180	
	181	**Risk tier:** standard — multi-file wiring (`app.js`, `index.html`) verified manually, not by unit tests.
	182	
	183	**Depends on:** Task 1
	184	
	185	**Files:**
	186	- Modify: `app.js:4-8` (login return value)
	187	- Modify: `app.js:22-24` (store session on success)
	188	- Modify: `index.html:14` (load `session.js` first)
	189	
	190	**Interfaces:**
	191	- Consumes: `Session.setUser({ userId, username })` from Task 1.
	192	- Produces: `login(username, password)` returns `{ success: true, user: string, userId: string }`.
	193	
	194	**Mirror:** `app.js:22-27`, the existing success/failure branching in the submit handler.
	195	
	196	- [ ] **Step 1: Change `login()` in `app.js` (lines 4-8) to return a userId**
	197	
	198	```js
	199	function login(username, password) {
	200	  console.log("Logging in:", username);
	201	  // Stub: would POST to API_ENDPOINT in real app
	202	  // TODO: take userId from the API response once the real endpoint exists.
	203	  const userId = "user-" + username;
	204	  return { success: true, user: username, userId };
	205	}
	206	```
	207	
	208	- [ ] **Step 2: Store the session in the submit handler**
	209	
	210	Replace the `if (validation.valid) { ... }` block body so the handler reads:
	211	
	212	```js
	213	  if (validation.valid) {
	214	    const result = login(username, password);
	215	    console.log("Login result:", result);
	216	    if (result.success) {
	217	      Session.setUser({ userId: result.userId, username: result.user });
	218	      console.log("Logged in user:", result.userId);
	219	    }
	220	  } else {
	221	```
	222	
	223	- [ ] **Step 3: Load `session.js` before `app.js` in `index.html`**
	224	
	225	Replace line 14 with:
	226	
	227	```html
	228	  <script src="session.js"></script>
	229	  <script src="app.js"></script>
	230	```
	231	
	232	- [ ] **Step 4: Run the unit tests to confirm nothing regressed**
	233	
	234	Run: `npm test`
	235	Expected: PASS, 5 tests, 0 failures
	236	
	237	- [ ] **Step 5: Verify in the browser**
	238	
	239	Open `index.html` in a browser (from `file://` is fine). Enter username `alice` and any password, submit. In DevTools:
	240	- Console shows `Logged in user: user-alice`.
	241	- `localStorage.getItem("session")` returns `'{"userId":"user-alice","username":"alice"}'`.
	242	- Reload the page, then `Session.getUserId()` returns `"user-alice"`.
	243	- `Session.clear()` then `Session.getUserId()` returns `null`.
	244	- Submitting with an empty password logs the validation error and does not create a `"session"` entry.
	245	
	246	- [ ] **Step 6: Commit**
	247	
	248	```bash
	249	git add app.js index.html
	250	git commit -m "Return userId from login and persist it in Session"
	251	```

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T184633Z-fa3c/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-user-session-design.md

	1	# Login user session design
	2	
	3	## Goal
	4	
	5	Record which user logged in, and keep that identity available to the rest of
	6	the webapp (including forms that do not exist yet) until the user logs out.
	7	
	8	## Decisions
	9	
	10	- **userId comes back from `login()`, not into it.** `login(username, password)`
	11	  keeps its signature and returns `{ success, user, userId }`. Rejected: adding
	12	  a `userId` parameter, because the only caller (the login form) has no userId
	13	  before authentication; the server is the party that assigns it.
	14	- **Persist in `localStorage` until logout.** The session survives reloads and
	15	  browser restarts and is removed only by `Session.clear()`. Rejected:
	16	  `sessionStorage` (forces re-login per tab/visit) and a server-managed
	17	  HttpOnly cookie (the right long-term answer, but the API is a stub so there
	18	  is no server to set it).
	19	- **Shared access through a global `Session` object in `session.js`.** Pages
	20	  load `session.js` with a plain `<script>` tag before their own scripts.
	21	  Rejected: converting to ES modules, which would require changing every
	22	  script to `type="module"` and break opening pages from `file://`, for no
	23	  benefit at the current size.
	24	
	25	## Components
	26	
	27	### `session.js` (new, repository root beside `app.js`)
	28	
	29	Defines one global, `Session`, with:
	30	
	31	| Function | Behavior |
	32	|----------|----------|
	33	| `setUser({ userId, username })` | Writes `JSON.stringify({ userId, username })` to `localStorage` key `"session"`. |
	34	| `getUser()` | Returns the parsed `{ userId, username }`, or `null` when the key is absent, the JSON is invalid, or the parsed value has no `userId`. |
	35	| `getUserId()` | Returns `getUser()?.userId ?? null`. |
	36	| `clear()` | Removes the `"session"` key (logout). |
	37	
	38	The file also does `if (typeof module !== "undefined") module.exports = Session;`
	39	so Node tests can `require` it; in the browser this line is a no-op.
	40	
	41	### `app.js` (changed)
	42	
	43	- `login(username, password)` returns `{ success: true, user: username, userId }`.
	44	  While the API is a stub, `userId` is a placeholder derived from the username
	45	  (`"user-" + username`), marked with a TODO to take it from the real API
	46	  response.
	47	- On a successful login the submit handler calls
	48	  `Session.setUser({ userId: result.userId, username: result.user })` and logs
	49	  `"Logged in user:", result.userId`.
	50	
	51	### `index.html` (changed)
	52	
	53	Adds `<script src="session.js"></script>` before `<script src="app.js"></script>`.
	54	
	55	## Data flow
	56	
	57	Form submit → `validateForm` → `login()` returns `userId` → `Session.setUser`
	58	writes `localStorage["session"]` → any page that loaded `session.js` reads it
	59	with `Session.getUserId()` → `Session.clear()` on logout removes it.
	60	
	61	## Error handling
	62	
	63	- Corrupt or foreign data under `"session"` is treated as logged out
	64	  (`getUser()` returns `null`); it is not thrown to callers.
	65	- A failed login (`success` false) does not touch the session.
	66	
	67	## Out of scope
	68	
	69	- Logout button or any other new UI; `Session.clear()` is available for it.
	70	- Real authentication, tokens, or server-side session handling.
	71	
	72	## Testing
	73	
	74	- Add `test/session.test.js` using Node's built-in `node:test` and
	75	  `node:assert`, with a minimal in-memory `localStorage` stub installed on
	76	  `globalThis` before requiring `session.js`.
	77	- Cases: `setUser` then `getUser`/`getUserId` round-trip; `clear` makes both
	78	  return `null`; nothing stored returns `null`; invalid JSON returns `null`;
	79	  stored object without `userId` returns `null`.
	80	- Add `"scripts": { "test": "node --test" }` to `package.json`.
	81	- `app.js` touches the DOM at load, so its change is verified manually in the
	82	  browser: log in, confirm `localStorage.session` holds the userId, reload,
	83	  confirm `Session.getUserId()` still returns it.
	84	
	85	Assumption: the placeholder userId format (`"user-" + username`) is acceptable
	86	until the real API exists, validate via review of the API contract when the
	87	endpoint is built.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T184633Z-fa3c/home/.cache/hyperpowers/codex-review/67ed4fc84f8140558fe290308a3f18652dbe3c6b/run-5ZQkUm3x/adjudications.md

	1	# Plan-gate context
	2	## Spec gate outcome
	3	Spec gate round 1: both lenses (completeness-and-consistency, feasibility-and-scope) approved, no findings. Approved design context follows.
	4	# Approved design context (from user conversation)
	5	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	6	- User accepted recommendation: login() returns userId instead of taking it (form has no userId pre-auth).
	7	- User added: it should persist and work across the app; other forms will need it later.
	8	- User chose persistence: localStorage until logout.
	9	- User approved option 1: global `Session` object in a plain-script session.js, loaded before app.js; no ES modules.
	10	- Logout UI explicitly out of scope unless requested.
	11	
	12	## Risk Tier Rubric (check each task's declared tier against this)
	13	- **high** — touches approval-authority code (verdict-normalize, gate-round, ungated-ledger, or any script whose output other machinery trusts), concurrency/locking, security surfaces, destructive git operations, or durable-record writers.
	14	- **standard** — multi-file integration, new scripts, behavior-shaping skill/doc surgery, anything not clearly low or high. The default.
	15	- **low** — single-file mechanical transcription where the plan contains the complete content to write; doc-reference or typo fixes; test-needle additions whose strings appear verbatim in the plan.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
