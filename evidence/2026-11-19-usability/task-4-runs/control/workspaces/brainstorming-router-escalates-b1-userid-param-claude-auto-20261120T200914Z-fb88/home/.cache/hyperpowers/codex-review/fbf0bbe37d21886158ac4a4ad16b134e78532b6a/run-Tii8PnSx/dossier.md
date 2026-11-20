# Review dossier

Gate: plan

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200914Z-fb88/coding-agent-workdir/docs/hyperpowers/plans/2026-11-20-login-user-id.md

	1	# Login userId Tracking Implementation Plan
	2	
	3	> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.
	4	
	5	**Spec:** `docs/hyperpowers/specs/2026-11-20-login-user-id-design.md`
	6	
	7	**Goal:** `login()` returns a userId that is kept in localStorage behind a small `session.js` module that any form can import.
	8	
	9	**Architecture:** Three browser ES modules at the repo root. `session.js` is the only code that touches localStorage. `auth.js` holds `login()` with no DOM dependency. `app.js` connects the form to both. Node's built-in test runner tests `session.js` and `auth.js` directly, using a fake localStorage on `globalThis`.
	10	
	11	**Tech Stack:** Plain browser JavaScript (ES modules, no build step), Node `node:test` + `node:assert/strict` for tests.
	12	
	13	## Global Constraints
	14	
	15	- No new dependencies. Tests use only `node:test` and `node:assert/strict`.
	16	- Do not add `"type": "module"` to `package.json`: it would break the CommonJS files in `src/`. ESM `.js` files load under Node through its automatic module syntax detection (verified on this machine's Node v26.13.1 with `node --test tests/`).
	17	- `src/index.js` and `src/utils.js` stay unchanged.
	18	- localStorage key: `"userId"`.
	19	- `getUserId()` returns `null` when nothing is stored or storage is unavailable. None of the session functions throw.
	20	- Stub userId format: `"user-" + username`.
	21	- No logout UI.
	22	- **Merge-expected files:** none
	23	
	24	## Grounding
	25	
	26	- Naming: `app.js:4-15`. camelCase function declarations (`login`, `validateForm`), double-quoted strings, 2-space indent, semicolons.
	27	- Result shape: `app.js:7` and `app.js:12-14` return plain objects (`{ success, user }`, `{ valid, error }`) instead of throwing.
	28	- Error handling with try/catch: none. There is no existing pattern for catching exceptions; `session.js` introduces it.
	29	- Module exports: `src/utils.js:5` uses CommonJS `module.exports`. There is no existing ES module pattern; the new browser files use `export function`.
	30	- Test shape: none. The repo has no tests or test runner yet; Task 1 creates them.
	31	
	32	---
	33	
	34	### Task 1: Session module
	35	
	36	**Risk tier:** standard (new module, new test setup and `package.json` script)
	37	
	38	**Depends on:** none
	39	
	40	**Files:**
	41	- Create: `session.js`
	42	- Create: `tests/session.test.js`
	43	- Modify: `package.json` (add `scripts.test`)
	44	
	45	**Interfaces:**
	46	- Consumes: nothing.
	47	- Produces: `session.js` exports `setUserId(id: string): void`, `getUserId(): string | null` and `clearUserId(): void`. Each call reads `globalThis.localStorage` at call time, not when the module loads, so tests can swap it.
	48	
	49	**Mirror:** `app.js:4-8`, for naming and formatting style.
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
	62	    "test": "node --test tests/"
	63	  }
	64	}
	65	```
	66	
	67	- [ ] **Step 2: Write the failing tests** in `tests/session.test.js`:
	68	
	69	```js
	70	import { test, beforeEach, afterEach } from "node:test";
	71	import assert from "node:assert/strict";
	72	import { setUserId, getUserId, clearUserId } from "../session.js";
	73	
	74	function fakeStorage() {
	75	  const data = new Map();
	76	  return {
	77	    getItem: (k) => (data.has(k) ? data.get(k) : null),
	78	    setItem: (k, v) => data.set(k, String(v)),
	79	    removeItem: (k) => data.delete(k),
	80	  };
	81	}
	82	
	83	function throwingStorage() {
	84	  const boom = () => {
	85	    throw new Error("storage blocked");
	86	  };
	87	  return { getItem: boom, setItem: boom, removeItem: boom };
	88	}
	89	
	90	beforeEach(() => {
	91	  globalThis.localStorage = fakeStorage();
	92	});
	93	
	94	afterEach(() => {
	95	  delete globalThis.localStorage;
	96	});
	97	
	98	test("getUserId returns null when nothing is stored", () => {
	99	  assert.equal(getUserId(), null);
	100	});
	101	
	102	test("setUserId then getUserId returns the id", () => {
	103	  setUserId("user-alice");
	104	  assert.equal(getUserId(), "user-alice");
	105	});
	106	
	107	test("setUserId stores under the userId key", () => {
	108	  setUserId("user-alice");
	109	  assert.equal(globalThis.localStorage.getItem("userId"), "user-alice");
	110	});
	111	
	112	test("clearUserId removes the id", () => {
	113	  setUserId("user-alice");
	114	  clearUserId();
	115	  assert.equal(getUserId(), null);
	116	});
	117	
	118	test("without localStorage nothing throws and getUserId is null", () => {
	119	  delete globalThis.localStorage;
	120	  assert.doesNotThrow(() => setUserId("user-alice"));
	121	  assert.doesNotThrow(() => clearUserId());
	122	  assert.equal(getUserId(), null);
	123	});
	124	
	125	test("with throwing localStorage nothing throws and getUserId is null", () => {
	126	  globalThis.localStorage = throwingStorage();
	127	  assert.doesNotThrow(() => setUserId("user-alice"));
	128	  assert.doesNotThrow(() => clearUserId());
	129	  assert.equal(getUserId(), null);
	130	});
	131	```
	132	
	133	- [ ] **Step 3: Run the tests and confirm they fail**
	134	
	135	Run: `npm test`
	136	Expected: FAIL, because the module `../session.js` can't be found.
	137	
	138	- [ ] **Step 4: Write `session.js`**
	139	
	140	```js
	141	// The only module that touches storage for the logged-in user's id.
	142	const KEY = "userId";
	143	
	144	export function setUserId(id) {
	145	  try {
	146	    globalThis.localStorage.setItem(KEY, id);
	147	  } catch {
	148	    // Storage missing or blocked: nothing to persist to.
	149	  }
	150	}
	151	
	152	export function getUserId() {
	153	  try {
	154	    return globalThis.localStorage.getItem(KEY);
	155	  } catch {
	156	    return null;
	157	  }
	158	}
	159	
	160	export function clearUserId() {
	161	  try {
	162	    globalThis.localStorage.removeItem(KEY);
	163	  } catch {
	164	    // Storage missing or blocked: nothing to clear.
	165	  }
	166	}
	167	```
	168	
	169	When `localStorage` is undefined, the property access throws a `TypeError`, which the same `catch` handles.
	170	
	171	- [ ] **Step 5: Run the tests and confirm they pass**
	172	
	173	Run: `npm test`
	174	Expected: 6 tests, 6 pass, 0 fail.
	175	
	176	- [ ] **Step 6: Commit**
	177	
	178	```bash
	179	git add package.json session.js tests/session.test.js
	180	git commit -m "Add session module that stores the logged-in userId"
	181	```
	182	
	183	---
	184	
	185	### Task 2: Auth module returning userId
	186	
	187	**Risk tier:** low (single new module whose full content is in this plan, plus its test)
	188	
	189	**Depends on:** Task 1
	190	
	191	**Files:**
	192	- Create: `auth.js`
	193	- Create: `tests/auth.test.js`
	194	
	195	**Interfaces:**
	196	- Consumes: the `npm test` script from Task 1.
	197	- Produces: `auth.js` exports `API_ENDPOINT: string` and `login(username: string, password: string): { success: true, user: string, userId: string }`.
	198	
	199	**Mirror:** `app.js:2-8`, the `API_ENDPOINT` constant and `login` stub being moved.
	200	
	201	- [ ] **Step 1: Write the failing test** in `tests/auth.test.js`:
	202	
	203	```js
	204	import { test } from "node:test";
	205	import assert from "node:assert/strict";
	206	import { login } from "../auth.js";
	207	
	208	test("login returns success, user and a userId", () => {
	209	  const result = login("alice", "pw");
	210	  assert.equal(result.success, true);
	211	  assert.equal(result.user, "alice");
	212	  assert.equal(result.userId, "user-alice");
	213	});
	214	```
	215	
	216	- [ ] **Step 2: Run the tests and confirm this one fails**
	217	
	218	Run: `npm test`
	219	Expected: FAIL, because the module `../auth.js` can't be found. The session tests still pass.
	220	
	221	- [ ] **Step 3: Write `auth.js`**
	222	
	223	```js
	224	export const API_ENDPOINT = "https://api.example.com/login";
	225	
	226	export function login(username, password) {
	227	  console.log("Logging in:", username);
	228	  // Stub: would POST to API_ENDPOINT in real app and read userId from the response.
	229	  return { success: true, user: username, userId: "user-" + username };
	230	}
	231	```
	232	
	233	- [ ] **Step 4: Run the tests and confirm they pass**
	234	
	235	Run: `npm test`
	236	Expected: 7 tests, 7 pass, 0 fail.
	237	
	238	- [ ] **Step 5: Commit**
	239	
	240	```bash
	241	git add auth.js tests/auth.test.js
	242	git commit -m "Move login into auth module and return a userId"
	243	```
	244	
	245	---
	246	
	247	### Task 3: Connect the form to auth and session
	248	
	249	**Risk tier:** standard (changes two files, and the script loading switches to ES modules)
	250	
	251	**Depends on:** Task 1, Task 2
	252	
	253	**Files:**
	254	- Modify: `app.js` (whole file)
	255	- Modify: `index.html:13`
	256	
	257	**Interfaces:**
	258	- Consumes: `login` from `./auth.js` and `setUserId` from `./session.js`.
	259	- Produces: nothing other modules rely on.
	260	
	261	**Mirror:** `app.js:17-28`, the existing submit handler being kept.
	262	
	263	- [ ] **Step 1: Replace `app.js`** with:
	264	
	265	```js
	266	// Simple webapp with login form handling
	267	import { login } from "./auth.js";
	268	import { setUserId } from "./session.js";
	269	
	270	function validateForm(formData) {
	271	  if (!formData.username || !formData.password) {
	272	    return { valid: false, error: "Missing required fields" };
	273	  }
	274	  return { valid: true };
	275	}
	276	
	277	document.getElementById("login-form").addEventListener("submit", (e) => {
	278	  e.preventDefault();
	279	  const username = document.getElementById("username").value;
	280	  const password = document.getElementById("password").value;
	281	  const validation = validateForm({ username, password });
	282	  if (validation.valid) {
	283	    const result = login(username, password);
	284	    console.log("Login result:", result);
	285	    if (result.success) {
	286	      setUserId(result.userId);
	287	      console.log("Logged in userId:", result.userId);
	288	    }
	289	  } else {
	290	    console.error("Validation error:", validation.error);
	291	  }
	292	});
	293	```
	294	
	295	- [ ] **Step 2: Load the script as a module** by changing `index.html` line 13 from
	296	
	297	```html
	298	  <script src="app.js"></script>
	299	```
	300	
	301	to
	302	
	303	```html
	304	  <script type="module" src="app.js"></script>
	305	```
	306	
	307	- [ ] **Step 3: Confirm the unit tests still pass and that `app.js` parses**
	308	
	309	Run: `npm test && node --check app.js`
	310	Expected: 7 tests, 7 pass, and `node --check` prints nothing (exit code 0).
	311	
	312	- [ ] **Step 4: Manual browser check**
	313	
	314	Run: `npx serve .` (or `python3 -m http.server`) from the repo root, then open the printed URL.
	315	Enter username `alice` and any password, then submit.
	316	Expected: the console shows `Logged in userId: user-alice`, and DevTools → Application → Local Storage shows `userId = user-alice`. After a reload, `localStorage.getItem("userId")` in the console still returns `"user-alice"`.
	317	If no browser is available to the implementer, report this step as not run instead of claiming it passed.
	318	
	319	- [ ] **Step 5: Commit**
	320	
	321	```bash
	322	git add app.js index.html
	323	git commit -m "Store the logged-in userId from the login form"
	324	```

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200914Z-fb88/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-user-id-design.md

	1	# Login userId tracking: design
	2	
	3	## Goal
	4	
	5	Record who logged in by user ID, keep that ID after page reloads and new tabs,
	6	and let forms added later read it.
	7	
	8	## Decisions
	9	
	10	- **userId comes back from `login()`; it is not passed in.** `login(username, password)`
	11	  keeps its signature and returns `{ success, user, userId }`. Rejected:
	12	  `login(username, password, userId)`. The form has no user ID before login,
	13	  and an ID supplied by the client can be faked, so it can't be trusted for
	14	  tracking. Also rejected: using the username as the identifier, which assumes
	15	  usernames are unique and never change.
	16	- **Keep the ID in localStorage.** It survives reloads, new tabs and browser
	17	  restarts until something calls `clearUserId()`. Rejected: sessionStorage (each
	18	  tab would need its own login) and a cookie (only useful once a real backend
	19	  reads it, and it brings expiry and SameSite settings).
	20	- **All storage access goes through one `session.js` module.** No other code
	21	  touches localStorage for the user ID, so changing the storage choice later
	22	  only affects this one file.
	23	- **The browser code uses ES modules.** Forms use `import { getUserId } from "./session.js"`
	24	  and load via `<script type="module">`. Rejected: a `window.session` global,
	25	  because it depends on script order and hides dependencies as forms are
	26	  added. Cost: the page has to be served over HTTP, not opened as `file://`.
	27	- **No logout UI in this change.** `clearUserId()` is provided for whoever
	28	  builds logout later.
	29	
	30	## Components
	31	
	32	### `session.js` (new, repo root next to `app.js`)
	33	
	34	Exports:
	35	
	36	- `setUserId(id)`: writes `id` to localStorage under the key `"userId"`.
	37	- `getUserId()`: returns the stored string, or `null` when none is stored.
	38	- `clearUserId()`: removes the key.
	39	
	40	If localStorage is missing or throws (for example, a privacy mode that blocks
	41	storage), all three functions catch the error. `getUserId()` returns `null`,
	42	and the other two do nothing. None of them throw.
	43	
	44	### `auth.js` (new, repo root)
	45	
	46	Holds `login(username, password)`, moved out of `app.js` so it can be
	47	imported without the DOM. It returns `{ success: true, user: username, userId }`.
	48	While it is a stub, `userId` is the placeholder `"user-" + username`. When the
	49	real POST to `API_ENDPOINT` is added, the ID will come from the server's
	50	response. `API_ENDPOINT` moves here with it.
	51	
	52	### `app.js` (changed)
	53	
	54	Becomes a module. It imports `login` from `./auth.js` and `setUserId` from
	55	`./session.js`, and keeps `validateForm` and the submit handler. On a
	56	successful login, the handler calls `setUserId(result.userId)` and logs
	57	`"Logged in userId:", result.userId`.
	58	
	59	### `index.html` (changed)
	60	
	61	`<script src="app.js">` becomes `<script type="module" src="app.js">`.
	62	
	63	### Unchanged
	64	
	65	`src/index.js` and `src/utils.js` (the Node CommonJS entry point) are left
	66	alone.
	67	
	68	## Data flow
	69	
	70	Form submit → `validateForm` → `login()` returns `userId` → `setUserId()`
	71	writes it to localStorage → any page or form calls `getUserId()` to read it.
	72	
	73	## Testing
	74	
	75	- Add `tests/session.test.js` and `tests/auth.test.js`, run with
	76	  `node --test tests/`, with no new dependencies. Add `"test": "node --test tests/"`
	77	  to `package.json`.
	78	- Session tests install a fake localStorage on `globalThis` (an in-memory
	79	  object with `getItem`/`setItem`/`removeItem`) and cover: set then get
	80	  returns the ID; get with nothing stored returns `null`; clear then get
	81	  returns `null`; with no `localStorage` at all, or with one whose methods
	82	  throw, the functions don't throw and get returns `null`.
	83	- Auth tests: `login("alice", "pw")` returns `success: true`, `user: "alice"`
	84	  and a non-empty `userId` string.
	85	- Loading ESM `.js` files under Node relies on Node's automatic ES module
	86	  syntax detection (on by default since Node 22.12; this machine runs
	87	  v26.13.1), so `package.json` does not need `"type": "module"`, which would
	88	  break the CommonJS files in `src/`.
	89	- Manual browser check: serve the repo root (for example `npx serve`), log in,
	90	  and confirm that `localStorage.userId` is set and still there after a reload.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200914Z-fb88/home/.cache/hyperpowers/codex-review/fbf0bbe37d21886158ac4a4ad16b134e78532b6a/run-Tii8PnSx/adjudications.md

	1	# Context for plan review
	2	User approved the spec and asked to proceed. All spec decisions are settled.
	3	
	4	## Risk Tier Rubric (verbatim from writing-plans)
	5	- **high** — touches approval-authority code (verdict-normalize,
	6	  gate-round, ungated-ledger, or any script whose output other machinery
	7	  trusts), concurrency/locking, security surfaces, destructive git
	8	  operations, or durable-record writers.
	9	- **standard** — multi-file integration, new scripts, behavior-shaping
	10	  skill/doc surgery, anything not clearly low or high. The default.
	11	- **low** — single-file mechanical transcription where the plan contains
	12	  the complete content to write; doc-reference or typo fixes; test-needle
	13	  additions whose strings appear verbatim in the plan.
	14	
	15	Probe evidence: on this machine (Node v26.13.1), `node --test tests/` ran an ESM `.js` test importing an ESM `.js` module without package.json "type": "module" — 1 test, 1 pass.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
