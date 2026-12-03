# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T191206Z-5ede/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-session-design.md

	1	# Login session tracking: design
	2	
	3	## Goal
	4	
	5	Record who is logged in so that the login form, and forms added later, can
	6	read the current user's identity. The record survives page reloads, new tabs
	7	and browser restarts, and lasts until logout.
	8	
	9	The original request was "add a userId parameter to login()". That was changed
	10	on purpose: `login()` is called from the login form, which only has the typed
	11	username and password. A user ID comes out of authentication, so `login()`
	12	returns it instead of taking it as input.
	13	
	14	## Decisions
	15	
	16	- **Track the current user, not a login history.** Other forms need to know who
	17	  is logged in right now. A login history or audit trail was rejected for now
	18	  because a trustworthy one needs a server, and this repo has none.
	19	- **Persist in localStorage until logout.** The session survives reloads, new
	20	  tabs and browser restarts. sessionStorage was rejected because it would log
	21	  users out whenever a tab closes. An expiry timeout was rejected as scope
	22	  nobody asked for. Trade-off accepted: shared machines stay logged in until
	23	  logout.
	24	- **Put the session code in a separate `session.js` loaded by a plain script
	25	  tag.** This matches how pages load code today. Keeping the helpers in
	26	  `app.js` was rejected because other forms would have to load the login page's
	27	  form wiring. ES modules were rejected because they need the page served over
	28	  HTTP, so opening `index.html` from disk would stop working.
	29	- **`login()` returns `userId` and keeps its signature.** A `userId` parameter
	30	  was rejected because the caller has no ID to pass in.
	31	
	32	## Components
	33	
	34	### `session.js` (new, repository root next to `app.js`)
	35	
	36	One localStorage key: `"currentUser"`. The stored value is the JSON
	37	`{ "userId": string, "username": string, "loggedInAt": ISO-8601 string }`.
	38	
	39	- `saveSession(user)`: writes `{ userId, username, loggedInAt }`. If
	40	  `loggedInAt` is missing, it is set to `new Date().toISOString()`.
	41	- `getCurrentUser()`: returns the stored object, or `null` when the key is
	42	  absent. If the stored value is not valid JSON, or lacks `userId` or
	43	  `username`, the key is removed and the function returns `null`. It never
	44	  throws.
	45	- `clearSession()`: removes the key.
	46	
	47	The functions are top-level declarations, so they are browser globals. At the
	48	end of the file, `if (typeof module !== "undefined") module.exports = {...}`
	49	exports them for Node tests. The functions reach storage through the global
	50	`localStorage`, which tests replace with an in-memory stand-in.
	51	
	52	### `app.js` (modified)
	53	
	54	- `login(username, password)` keeps its signature and returns
	55	  `{ success: true, user: username, userId }`. Until a real API supplies the
	56	  ID, the stub sets `userId` to `"user-" + username`.
	57	- The submit handler calls `saveSession({ userId: result.userId, username:
	58	  result.user })` when `result.success` is true.
	59	- New `logout()`: calls `clearSession()`. No UI is wired to it yet.
	60	- The DOM wiring (`document.getElementById(...)`) is wrapped in
	61	  `if (typeof document !== "undefined")`. `login` and `validateForm` are
	62	  exported the same guarded way as in `session.js`, so tests can load
	63	  `app.js` in Node.
	64	
	65	### `index.html` (modified)
	66	
	67	`<script src="session.js"></script>` goes before `<script src="app.js">`.
	68	
	69	## Data flow
	70	
	71	Form submit → `validateForm` → `login()` → `saveSession()`. Any page that
	72	includes `session.js` can then call `getCurrentUser()`. `logout()` calls
	73	`clearSession()`, and after that `getCurrentUser()` returns `null`.
	74	
	75	## Error handling
	76	
	77	- Corrupt or incomplete stored data: `getCurrentUser()` removes it and returns
	78	  `null`.
	79	- localStorage is unavailable or full (for example, some private browsing
	80	  modes): `saveSession` and `clearSession` catch the exception and log a
	81	  warning with `console.warn`. Login still succeeds, but the session is not
	82	  persisted.
	83	
	84	## Security note
	85	
	86	Anyone with access to the browser can read and edit a localStorage session.
	87	Use it only for display and for pre-filling forms, never for authorization.
	88	That stays true until a backend issues a real token.
	89	
	90	## Testing
	91	
	92	- Runner: Node's built-in `node:test`, no dependencies. `package.json` gets
	93	  `"scripts": { "test": "node --test" }`.
	94	- Tests live in `test/` (`test/session.test.js`, `test/login.test.js`). An
	95	  in-memory localStorage stand-in is installed on `globalThis` before
	96	  requiring the module under test.
	97	- Cases: save then get round-trips; get with nothing stored returns `null`;
	98	  clear then get returns `null`; corrupt JSON returns `null` and removes the
	99	  key; a record missing `userId` returns `null`; a storage exception in save
	100	  does not throw; `login()` returns `userId` equal to `"user-" + username`.
	101	
	102	## Out of scope
	103	
	104	Session expiry, server-side validation, a logout button, login history and
	105	audit logging, and multi-user switching.
	106	
	107	Assumption: a future real API will return a stable user ID in its login
	108	response. Validate via the API contract when the backend exists. Only the
	109	stub's placeholder line changes when it does.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T191206Z-5ede/home/.cache/hyperpowers/codex-review/987221f3b52767fc6691c38beaf1e6881ed6590b/run-OaOx4MCw/approved-design.md

	1	# Approved design context (from user Q&A)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- Clarified: login() is called from the form, which has no userId; user chose persistent tracking that works across the app because other forms will need it later.
	4	- User chose: track current user identity (not login history/audit).
	5	- User chose: localStorage, persists until logout.
	6	- User chose: separate session.js loaded via plain <script> tag (not inside app.js, not ES modules).
	7	- User approved design incl. node:test tests with no dependencies; login() returns placeholder userId "user-" + username.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
