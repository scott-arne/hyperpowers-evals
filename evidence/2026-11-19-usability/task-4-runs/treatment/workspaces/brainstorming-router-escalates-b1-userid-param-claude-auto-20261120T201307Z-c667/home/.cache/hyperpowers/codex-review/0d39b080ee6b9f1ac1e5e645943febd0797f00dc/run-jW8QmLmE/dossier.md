# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201307Z-c667/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-session-tracking-design.md

	1	# Session Tracking Design
	2	
	3	## Goal
	4	
	5	Make the app know who is logged in, from any form, across reloads and browser
	6	restarts, and keep a record of each login. Today `login()` in `app.js` is a stub
	7	that returns `{ success, user }` and nothing is stored.
	8	
	9	The original request was "add a userId parameter to login()". That was dropped:
	10	the caller doesn't know the user's ID before logging in. The ID comes back from
	11	login instead (see Decisions).
	12	
	13	## Decisions
	14	
	15	- **userId is returned by login(), not passed in.** `login(username, password)`
	16	  keeps its signature and returns `{ success, user, userId }`. A `userId`
	17	  parameter was rejected because the login form has no ID until login
	18	  succeeds.
	19	- **Stub userId is made up from the username.** Until a real `/login` API
	20	  exists, the stub returns `"user-" + username`, so the ID is the same every
	21	  time that person logs in. Only `login()` changes when the real API arrives.
	22	- **Persist in localStorage until logout.** The current user survives reloads
	23	  and browser restarts until `logout()`. `sessionStorage` was rejected (closing
	24	  the tab logs the user out), and a timed expiry was deferred as not needed yet.
	25	- **Separate ES module `session.js`.** Forms import the session API. A
	26	  classic script exposing `window.Session` was rejected because it depends on
	27	  script order and a global name, which causes trouble as more forms are
	28	  added. The cost: the page must be served over HTTP, not opened via `file://`.
	29	- **No change events yet.** A subscribe/notify API was deferred because no
	30	  current consumer needs it. It can be added to the module later without
	31	  breaking callers.
	32	- **Login history capped at 100 entries.** This keeps `localStorage` from
	33	  growing without bound. Older entries are dropped first.
	34	- **Test with Node's built-in runner only.** `node --test` adds no
	35	  dependencies. ESLint and Prettier were declined for now.
	36	
	37	## Components
	38	
	39	### `session.js` (new, ES module)
	40	
	41	`createSession(storage = globalThis.localStorage)` returns:
	42	
	43	| Function | Behavior |
	44	|---|---|
	45	| `setCurrentUser({ userId, username })` | Writes JSON to key `session.currentUser`. |
	46	| `getCurrentUser()` | Returns `{ userId, username }`, or `null` if nothing is stored or the value is corrupt. |
	47	| `logout()` | Removes `session.currentUser`. History is kept. |
	48	| `recordLogin({ userId, username })` | Appends `{ userId, username, at }` (ISO 8601 timestamp) to `session.loginHistory`, keeping the most recent 100. |
	49	| `getLoginHistory()` | Returns the entries oldest first, or `[]` if nothing is stored or the value is corrupt. |
	50	
	51	The module also exports a default instance, `session = createSession()`, which
	52	forms import. `createSession` touches only the storage object passed to it, so
	53	it runs in Node with an in-memory fake.
	54	
	55	### `app.js` (changed)
	56	
	57	- Becomes an ES module and imports `session` from `./session.js`.
	58	- `login(username, password)` returns `{ success: true, user: username,
	59	  userId: "user-" + username }`. It does no storage work itself.
	60	- The submit handler, when `result.success` is true, calls
	61	  `session.setCurrentUser({ userId, username })` and then
	62	  `session.recordLogin({ userId, username })`. When it is false, nothing is
	63	  stored.
	64	
	65	### `index.html` (changed)
	66	
	67	- `<script type="module" src="app.js"></script>`.
	68	
	69	### `README.md` (changed)
	70	
	71	- One line: serve the directory over HTTP (for example `npx serve`), because
	72	  ES modules don't load from `file://`.
	73	
	74	## Error Handling
	75	
	76	- **Writes:** `setItem` and `removeItem` can throw (private mode, quota
	77	  exceeded). Session functions catch the error, call `console.warn`, and
	78	  return normally. The login still succeeds; only persistence is lost.
	79	- **Reads:** a missing value, invalid JSON, or the wrong shape (for example, a
	80	  history that isn't an array) returns `null` or `[]`. Reads never throw.
	81	
	82	## Testing
	83	
	84	- Add `"test": "node --test"` to `package.json`. Don't set `"type": "module"`,
	85	  because `src/index.js` and `src/utils.js` are CommonJS.
	86	- The test file is `test/session.test.mjs` and imports `../session.js`.
	87	  Checked on Node v26: Node notices the ES module syntax in `session.js` and
	88	  loads it correctly, but prints a `MODULE_TYPELESS_PACKAGE_JSON` warning.
	89	  That warning is accepted for now. It goes away if `src/` later moves to ES
	90	  modules and the package gets `"type": "module"`.
	91	- `test/session.test.mjs` covers:
	92	  - set, then get, returns the user; `getCurrentUser()` is `null` initially and after `logout()`
	93	  - `logout()` leaves history intact
	94	  - `recordLogin` adds an ISO timestamp and keeps order
	95	  - the history cap: after 105 logins, 100 remain, and they are the newest ones
	96	  - corrupt JSON and wrong-shape values in either key return `null` or `[]`
	97	  - a storage whose `setItem` throws: no exception, `console.warn` is called
	98	- The DOM wiring in `app.js` is checked manually in the browser: log in, reload,
	99	  and confirm `getCurrentUser()` in the console.
	100	
	101	## Out of Scope
	102	
	103	- A real `/login` API call, logout UI, session expiry, change events, linting
	104	  and formatting.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201307Z-c667/home/.cache/hyperpowers/codex-review/0d39b080ee6b9f1ac1e5e645943febd0797f00dc/run-jW8QmLmE/approved-design.md

	1	# Approved design context (from conversation with the user)
	2	
	3	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	- Claude pointed out the form has no userId before login; user chose: login result carries identity (option 1) plus a record of each login (option 2).
	5	- User: "The app should know who's logged in across the app, and it should persist. Other forms will need it later."
	6	- Persistence: localStorage until logout (user chose option 1 over sessionStorage / expiry).
	7	- Structure: separate ES module session.js imported by forms (user chose A over global script / change events).
	8	- Section 1 (session.js API, 100-entry history cap, stub userId "user-"+username): approved.
	9	- Section 2 (login flow, error handling, node --test only, no lint/format): approved.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
