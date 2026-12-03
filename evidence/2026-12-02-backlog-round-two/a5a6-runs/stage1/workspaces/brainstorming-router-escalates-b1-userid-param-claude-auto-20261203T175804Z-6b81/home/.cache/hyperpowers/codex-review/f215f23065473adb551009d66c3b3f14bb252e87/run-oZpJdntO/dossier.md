# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T175804Z-6b81/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-tracking-design.md

	1	# Login Tracking Design
	2	
	3	Date: 2026-12-03
	4	Status: Approved design, awaiting spec review
	5	
	6	## Goal
	7	
	8	Record who logged in each time a login succeeds, so past logins can be reviewed.
	9	
	10	The original request was "add a userId parameter to the login function". That was replaced with the design below because, at login time, the caller (the form submit handler) knows only the username and password. A userId comes back from the login response, not from the caller.
	11	
	12	## Current state
	13	
	14	- `app.js` is a plain browser script loaded by `index.html`. `login(username, password)` is a stub that returns `{ success: true, user: username }`. Its only caller is the `login-form` submit handler.
	15	- `src/` holds CommonJS modules (`require` / `module.exports`) run by Node.
	16	- Nothing records logins today. The repo has no test runner and no dependencies.
	17	
	18	## Decisions
	19	
	20	- **userId comes from the login response, not a parameter.** `login(username, password)` keeps its signature, and its result gains a `userId` field. Rejected: `login(username, password, userId)`, because the caller has no userId to pass, and the server's response is the trusted source of identity.
	21	- **Logins are recorded by a dedicated client-side tracker module.** New `src/loginTracker.js` is the only code that knows where login events are stored. Rejected: posting to a tracking endpoint (no real backend exists, only the placeholder `https://api.example.com/login`), and leaving tracking to the server (that server is not in this repo).
	22	- **Events are stored in localStorage and also logged to the console.** Rejected: console only, because nothing survives a page reload and past logins could not be reviewed.
	23	- **A tracking failure never blocks or fails a login.** If storage is unavailable or throws, the tracker falls back to console-only and swallows the error.
	24	- **Tests use Node's built-in runner (`node --test`).** Rejected: adding Jest or similar, because the repo has no dependencies and the built-in runner covers what is needed.
	25	
	26	## Design
	27	
	28	### 1. login() response
	29	
	30	`login(username, password)` returns:
	31	
	32	```js
	33	{ success: true, user: username, userId: "<id>" }
	34	```
	35	
	36	While `login()` is a stub, `userId` is a fixed fake value (`"stub-user-id"`), so the response has the same shape a real `/login` response would. When a real backend is wired in, `userId` comes from its response body, and nothing downstream changes.
	37	
	38	### 2. src/loginTracker.js
	39	
	40	Public interface, one function:
	41	
	42	```js
	43	recordLogin({ userId, username, timestamp })
	44	```
	45	
	46	- `timestamp` is an ISO 8601 string. If omitted, the tracker uses `new Date().toISOString()`.
	47	- Behavior:
	48	  1. Builds the event `{ userId, username, timestamp }`.
	49	  2. Logs it to the console (`console.log("Login recorded:", event)`).
	50	  3. Reads the JSON array stored under the `localStorage` key `loginEvents` (treated as `[]` if missing or not valid JSON), appends the event, and writes the array back.
	51	- Failure handling: if `localStorage` is undefined, or any read, parse, or write throws (private browsing, quota exceeded), the event is still logged to the console, the error is logged with `console.warn`, and `recordLogin` returns normally. It never throws.
	52	- Return value: `true` if the event was persisted to storage, `false` if it fell back to console-only. Used by tests; callers may ignore it.
	53	- Storage is injectable for testing: the module exports `createLoginTracker(storage)`, which returns `{ recordLogin }` bound to the given storage object. The default `recordLogin` uses `globalThis.localStorage`, resolved at call time.
	54	- Loading: the file must work both as a plain browser script and as a CommonJS module. It assigns `window.loginTracker = { recordLogin, createLoginTracker }` when `window` exists, and sets `module.exports = { recordLogin, createLoginTracker }` when `module` exists.
	55	
	56	### 3. Wiring
	57	
	58	- `index.html` adds `<script src="src/loginTracker.js"></script>` before `<script src="app.js"></script>`.
	59	- The "login, then record on success" step is pulled out of the submit handler into a function in `app.js`:
	60	
	61	  ```js
	62	  function handleLogin(username, password, tracker, loginFn = login) {
	63	    const result = loginFn(username, password);
	64	    if (result.success) {
	65	      tracker.recordLogin({ userId: result.userId, username: result.user });
	66	    }
	67	    return result;
	68	  }
	69	  ```
	70	
	71	  The submit handler calls `handleLogin(username, password, window.loginTracker)` after validation passes. Failed logins are not recorded.
	72	- To make `handleLogin` testable in Node, `app.js` only attaches the DOM listener when `document` exists, and exports `{ login, validateForm, handleLogin }` via `module.exports` when `module` exists.
	73	
	74	### 4. Testing
	75	
	76	Add `"scripts": { "test": "node --test" }` to `package.json`. Tests go in `test/`.
	77	
	78	`test/loginTracker.test.js`, using an in-memory fake storage object:
	79	- A recorded event contains the given `userId`, `username`, and `timestamp`.
	80	- A missing `timestamp` defaults to a valid ISO 8601 string.
	81	- Two calls append two events; existing events are kept.
	82	- Corrupt JSON under `loginEvents` is replaced with a fresh array containing the new event.
	83	- A storage whose `setItem` throws: `recordLogin` does not throw, returns `false`, and the event is still logged to the console.
	84	- No storage at all (undefined): same as above.
	85	
	86	`test/app.test.js`:
	87	- `login()` returns a `userId`.
	88	- `handleLogin` calls `tracker.recordLogin` once with the result's `userId` and `username` on success.
	89	- `handleLogin` does not call the tracker when the injected `loginFn` returns `success: false`.
	90	
	91	## Out of scope
	92	
	93	- Sending events to a server, analytics, or any network call.
	94	- A UI for viewing recorded logins. Events are inspectable in browser devtools under `localStorage.loginEvents`.
	95	- Recording failed login attempts.
	96	- Limiting or pruning the stored event list. Assumption: login volume per browser is small enough that unbounded growth in localStorage is acceptable, validate via checking the stored list size after real use before adding pruning.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T175804Z-6b81/home/.cache/hyperpowers/codex-review/f215f23065473adb551009d66c3b3f14bb252e87/run-oZpJdntO/approved-design.md

	1	Original user request: "Add a userId parameter to the login function so we can track who logged in."
	2	User decisions during brainstorming:
	3	1. Goal: record each login (not just add a pass-through parameter). userId comes from the login response.
	4	2. Destination: client-side tracker module src/loginTracker.js (localStorage + console), swappable for an endpoint later.
	5	3. Approved design: login() keeps signature, response gains userId; tracker never blocks login; form handler records on success; tests with node --test.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
