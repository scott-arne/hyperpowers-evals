# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T204629Z-7c49/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-session-tracking-design.md

	1	# Login Session Tracking — Design
	2	
	3	## Goal
	4	
	5	After a successful login, remember who logged in (their userId) for as long as
	6	they stay logged in, so that other forms added later can read it.
	7	
	8	## Current State
	9	
	10	- `index.html` has a single login form and loads `app.js` with one plain
	11	  `<script>` tag. There is no bundler and no module system.
	12	- `login(username, password)` in `app.js` is a stub. It returns
	13	  `{ success: true, user: username }` and is called from exactly one place, the
	14	  form's submit handler.
	15	- The Node code in `src/` has nothing to do with login and is not changed.
	16	- The repo has no test runner.
	17	
	18	## Design
	19	
	20	### `session.js` (new, repo root)
	21	
	22	A plain browser script, loaded before `app.js`. It provides three functions as
	23	browser globals and also exports them through `module.exports` when that exists,
	24	so Node tests can `require` it.
	25	
	26	- `saveSession({ userId, username }, storage = window.localStorage)` writes
	27	  `JSON.stringify({ userId, username })` under the key `currentUser`.
	28	- `getCurrentUserId(storage = window.localStorage)` returns the saved `userId`.
	29	  It returns `null` when the key is missing, the value is not valid JSON, the
	30	  parsed value has no `userId`, or reading from storage throws.
	31	- `clearSession(storage = window.localStorage)` removes `currentUser`.
	32	
	33	`storage` can be any object with `getItem`, `setItem` and `removeItem`. The
	34	default is resolved when the function is called, so loading `session.js` in
	35	Node (where there is no `window`) does not throw.
	36	
	37	### `login()` in `app.js`
	38	
	39	The signature stays `login(username, password)`. The stub now returns
	40	`{ success: true, user: username, userId: username }`, with the comment
	41	`// stub: real id comes from API` on the `userId` line. When the API exists,
	42	`userId` comes from the API's response instead.
	43	
	44	To make `login()` testable, `app.js` attaches the submit listener only when
	45	`document` exists, and exports `login` through `module.exports` when that
	46	exists. Nothing changes in the browser.
	47	
	48	### Submit handler in `app.js`
	49	
	50	When `result.success` is true, it calls
	51	`saveSession({ userId: result.userId, username: result.user })`. A failed login
	52	saves nothing.
	53	
	54	### `index.html`
	55	
	56	Adds `<script src="session.js"></script>` immediately before the `app.js` tag.
	57	Future pages that need the current user add the same tag.
	58	
	59	## Error Handling
	60	
	61	- If `saveSession` or `clearSession` throws because storage is unavailable
	62	  (private mode or a full quota), it catches the error and does nothing else.
	63	  The login still succeeds.
	64	- `getCurrentUserId` treats every failure as "not logged in" and returns `null`.
	65	
	66	## Security Limit
	67	
	68	The saved userId is only a convenience. Any script on the page can read or
	69	change localStorage, so nothing may use `getCurrentUserId()` to decide what a
	70	user is allowed to do. Proper authorization needs a server-side session (for
	71	example an HttpOnly cookie), which is out of scope until the API exists.
	72	
	73	## Testing
	74	
	75	Tests use Node's built-in `node:test` and `node:assert`, with no new
	76	dependencies. `package.json` gets `"test": "node --test"`, and tests live in
	77	`test/`.
	78	
	79	- `test/session.test.js` uses an in-memory fake storage and covers:
	80	  - save, then read, returns the userId
	81	  - clear, then read, returns `null`
	82	  - reading with nothing saved returns `null`
	83	  - reading a value that is not valid JSON returns `null`
	84	  - a storage object whose `setItem` throws does not make `saveSession` throw
	85	- `test/app.test.js` checks that `login()` returns `userId` alongside `success`
	86	  and `user`.
	87	- Manual check in a browser: log in, confirm `localStorage.currentUser` is set,
	88	  reload, and confirm `getCurrentUserId()` still returns the id.
	89	
	90	## Out of Scope
	91	
	92	- A logout button or UI. `clearSession()` exists so that one can be added later.
	93	- Calling the real API, and server-side sessions.
	94	- Converting the app to ES modules.
	95	
	96	## Decisions
	97	
	98	- **The userId comes from login, not from the caller.** `login()` returns the
	99	  userId instead of taking it as a parameter. A parameter was rejected because
	100	  nothing on the page knows the userId before login, and an id the client
	101	  chooses could be faked.
	102	- **Store it in localStorage until logout.** Rejected sessionStorage, because
	103	  the identity would be lost on every new tab, against the "persist"
	104	  requirement. Rejected a server HttpOnly cookie for now, because the login
	105	  endpoint is still a stub.
	106	- **Share it through a plain `session.js` script.** Rejected ES modules,
	107	  because they would mean converting `app.js` now and serving the page over HTTP
	108	  instead of opening it as a file.
	109	- **The stub uses the username as the userId.** This stands in for the real
	110	  API, so the rest of the flow can be built and tested now. Assumption: the real
	111	  API returns a stable `userId` in its login response, validate via the API
	112	  contract when the endpoint is built.
	113	- **Test with `node:test`.** Rejected Jest to avoid adding dependencies to a
	114	  repo that has none.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T204629Z-7c49/home/.cache/hyperpowers/codex-review/db54edefd3bf550ffea6c88598729a1376487b52/run-vMOoAecr/approved-design.md

	1	# Approved design context (from the brainstorming conversation)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions:
	6	1. userId source: returned by login() (not a caller-supplied parameter); the stub fakes it until the API exists.
	7	2. Tracking: "It should persist, and work across the app. Other forms will need it later."
	8	3. Lifetime: localStorage until logout, with a clearSession() for logout.
	9	4. Sharing: a plain shared session.js loaded via its own <script> tag before app.js, providing saveSession(), getCurrentUserId(), clearSession().
	10	5. User approved the presented design ("looks good, go ahead"), including: stub uses username as userId; no logout UI; node:test for tests; login() signature unchanged.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
