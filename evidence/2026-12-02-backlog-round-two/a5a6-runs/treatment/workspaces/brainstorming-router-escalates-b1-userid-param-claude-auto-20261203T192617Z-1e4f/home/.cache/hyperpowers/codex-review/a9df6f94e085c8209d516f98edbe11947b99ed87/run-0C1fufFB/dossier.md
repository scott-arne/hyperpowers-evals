# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T192617Z-1e4f/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-tracking-design.md

	1	# Login Tracking Design
	2	
	3	## Goal
	4	
	5	Record who logged in. Each successful login stores the user's ID and a
	6	timestamp, and the record persists. Forms added later can use the same
	7	tracker.
	8	
	9	The original request was to add a `userId` parameter to `login()`. That
	10	was dropped: the login form only collects username and password, so the
	11	caller has no user ID before login. The ID comes *out* of `login()`
	12	instead of going in.
	13	
	14	## Current State
	15	
	16	- `index.html` loads `app.js` with a classic `<script>` tag.
	17	- `app.js` has a stub `login(username, password)` returning
	18	  `{ success: true, user: username }`, plus `validateForm` and a form
	19	  submit handler that calls them.
	20	- Nothing records logins except `console.log("Logging in:", username)`.
	21	- There is no test setup. `package.json` has no `scripts` entry, and
	22	  `src/` holds a separate CommonJS entry point that this work doesn't
	23	  touch.
	24	
	25	## Design
	26	
	27	### Tracker module: `tracker.mjs` (repo root, next to `app.js`)
	28	
	29	An ES module with one job: record logins through a storage adapter.
	30	
	31	- `createTracker(storage)` returns `{ recordLogin(userId), getLogins() }`.
	32	  - `storage` is any object with `load(): Array` and `save(Array): void`.
	33	  - `recordLogin(userId)` appends `{ userId, timestamp }` to the list,
	34	    where `timestamp` is `new Date().toISOString()`, then saves the list.
	35	  - `getLogins()` returns the stored list, oldest first.
	36	- `localStorageAdapter(key = "loginHistory", store = globalThis.localStorage)`
	37	  returns a storage adapter that keeps a JSON array under `key`. The
	38	  `store` argument lets tests pass in an in-memory fake.
	39	- `loginTracker` is an exported default instance,
	40	  `createTracker(localStorageAdapter())`, created lazily on first use so
	41	  that importing the module in Node (where there is no localStorage)
	42	  doesn't throw.
	43	
	44	A server adapter that implements the same `load`/`save` interface can
	45	replace `localStorageAdapter` later without changing any caller. Building
	46	it is out of scope here.
	47	
	48	### Changes to `app.js` and `index.html`
	49	
	50	- `login(username, password)` keeps its signature and returns
	51	  `{ success: true, userId }`. Until a real API exists, the stub sets
	52	  `userId` to `username`.
	53	- `app.js` imports `loginTracker` from `./tracker.mjs`. When the submit
	54	  handler gets `result.success`, it calls
	55	  `loginTracker.recordLogin(result.userId)`.
	56	- `index.html` loads `app.js` with `<script type="module" src="app.js">`.
	57	  Module scripts are deferred, so the existing
	58	  `document.getElementById("login-form")` still finds the form.
	59	
	60	### Error Handling
	61	
	62	- `recordLogin` throws `TypeError` when `userId` is empty or not a
	63	  string, because that is a programming error in the caller.
	64	- If storage fails (localStorage missing, quota exceeded, a `save` that
	65	  throws), `recordLogin` catches the error, calls `console.warn`, and
	66	  returns normally. Tracking must never block a login.
	67	- If the stored value is missing, isn't valid JSON or isn't an array,
	68	  `load` returns `[]`. `getLogins()` therefore returns `[]` and the next
	69	  `recordLogin` overwrites the bad value.
	70	
	71	### Testing
	72	
	73	- Tests live in `tracker.test.mjs` and use Node's built-in runner.
	74	  `package.json` gets `"scripts": { "test": "node --test" }`. There are
	75	  no new dependencies.
	76	- Tests use an in-memory fake `store` with `getItem`/`setItem`:
	77	  - `recordLogin` adds one `{ userId, timestamp }` entry with an ISO
	78	    timestamp.
	79	  - Several logins come back from `getLogins()` in order.
	80	  - A store whose `setItem` throws: `recordLogin` doesn't throw and
	81	    `console.warn` is called.
	82	  - Corrupt JSON and non-array JSON both read back as `[]`.
	83	  - An empty or non-string `userId` throws `TypeError`.
	84	  - Importing `tracker.mjs` in Node, where there is no localStorage,
	85	    doesn't throw.
	86	- `app.js` reaches into the page when it loads, so the change to it is
	87	  checked by hand: serve the folder (e.g. `npx serve .`), submit the
	88	  form, and confirm a `loginHistory` entry appears in localStorage.
	89	
	90	## Decisions
	91	
	92	- **The user ID is returned by `login()`, not passed into it.** The
	93	  request asked for a `userId` parameter, but the caller has no ID
	94	  before login. Making `login()` return the ID was chosen. Adding the
	95	  parameter was rejected because it would always be undefined or made
	96	  up.
	97	- **Storage goes through a swappable adapter, with localStorage
	98	  first.** Chosen so that logins persist today, with no backend, while
	99	  leaving a path to a server. A server-only version was rejected
	100	  because no backend exists. Writing straight to localStorage was
	101	  rejected because moving to a server would then mean rewriting the
	102	  tracker.
	103	- **The tracker is an ES module (`tracker.mjs`).** Chosen so that later
	104	  forms can import it and Node's built-in runner can test it without a
	105	  bundler. The `.mjs` extension keeps it a module without setting
	106	  `"type": "module"`, which would break the CommonJS `src/` code. A
	107	  classic script with a global was rejected because it relies on script
	108	  order and is hard to test. Putting the code inside `app.js` was
	109	  rejected because other forms couldn't reuse it.
	110	- **Tracking failures never block login.** Chosen because tracking is
	111	  secondary to logging in. Storage errors are logged with
	112	  `console.warn` and otherwise ignored.
	113	
	114	## Out of Scope
	115	
	116	- A server adapter or tracking endpoint.
	117	- Real authentication or real user IDs from an API.
	118	- A screen for viewing login history.
	119	- Limiting or pruning stored history. Assumption: login volume per
	120	  browser is small enough that an unbounded list is fine, validate via
	121	  checking the size of `loginHistory` once real usage exists.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T192617Z-1e4f/home/.cache/hyperpowers/codex-review/a9df6f94e085c8209d516f98edbe11947b99ed87/run-0C1fufFB/approved-design.md

	1	# Approved design context (from the brainstorming session)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions, in order:
	6	1. Tracking means: login() returns the user's ID (stubbed for now) and the app records it. No new parameter.
	7	2. Records must persist, and other forms will reuse the tracker later.
	8	3. Persistence: pluggable storage adapter, localStorage first, server adapter later.
	9	4. Packaging: ES module file (tracker.mjs); app.js loaded as type="module".
	10	5. The user approved the in-chat design summarised in the spec, including: failures never block login; userId stubbed as username; tests with node --test.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
