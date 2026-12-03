# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T190828Z-4a88/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-user-tracking-design.md

	1	# Login user tracking — design
	2	
	3	## Goal
	4	
	5	Record who logged in, keep it across page reloads, and make it available to
	6	other forms in the app later.
	7	
	8	## Context
	9	
	10	The app is static: `index.html` loads `app.js`. `login(username, password)` in
	11	`app.js` is a stub that returns `{ success: true, user: username }`, and its only
	12	caller is the login form's submit handler. Nothing on the page knows a user ID
	13	before login, so the ID has to come back from the login call rather than go in
	14	as a parameter.
	15	
	16	## Design
	17	
	18	### `session.js` (new)
	19	
	20	A shared module that owns the "current user" record in `localStorage`.
	21	
	22	- `setCurrentUser({ userId, username })` stores
	23	  `{ userId, username, loggedInAt }` as JSON under the key `currentUser`.
	24	  `loggedInAt` is an ISO-8601 timestamp taken when the call is made.
	25	- `getCurrentUser()` returns the stored object. It returns `null` if the key is
	26	  missing, the value is not valid JSON, or `localStorage` throws.
	27	- `clearCurrentUser()` removes the key.
	28	- `setCurrentUser` and `clearCurrentUser` catch storage errors (private mode,
	29	  quota exceeded), log them with `console.error`, and do not throw.
	30	- In the browser it exposes the three functions as globals. Under Node,
	31	  `module.exports` makes them available to tests. The storage object is read
	32	  from `globalThis.localStorage` when each call is made, so tests can install a
	33	  fake.
	34	
	35	### `app.js`
	36	
	37	- `login(username, password)` keeps its signature. Its stub response gains a
	38	  `userId`: `"user-" + username`. This stands in for the ID the real API at
	39	  `API_ENDPOINT` would return.
	40	- When `result.success` is true, the submit handler calls
	41	  `setCurrentUser({ userId: result.userId, username: result.user })`. If login
	42	  fails, nothing is stored.
	43	
	44	### `index.html`
	45	
	46	Loads `session.js` before `app.js`.
	47	
	48	### Data flow
	49	
	50	form submit → `validateForm` → `login()` → `{ success, user, userId }` →
	51	`setCurrentUser` → `localStorage["currentUser"]`. Other forms call
	52	`getCurrentUser()`.
	53	
	54	## Testing
	55	
	56	`session.test.js` runs under Node's built-in runner (`node --test`), with an
	57	in-memory fake `localStorage` installed on `globalThis`. Cases:
	58	
	59	1. Saving a user and reading it back returns the same `userId` and `username`,
	60	   plus a `loggedInAt` string.
	61	2. `getCurrentUser()` returns `null` when nothing is stored.
	62	3. `getCurrentUser()` returns `null` when the stored value is corrupt JSON.
	63	4. `clearCurrentUser()` removes the record.
	64	5. A `localStorage` whose methods throw: `setCurrentUser` does not throw, and
	65	   `getCurrentUser` returns `null`.
	66	
	67	`package.json` gets `"test": "node --test"`. No new dependencies.
	68	
	69	## Out of scope
	70	
	71	A backend audit trail, logout UI, and wiring other forms to `getCurrentUser()`.
	72	
	73	## Decisions
	74	
	75	- **Return the userId from login instead of adding a parameter:** the caller has
	76	  no user ID before login, so a parameter would have nothing real to carry.
	77	  Rejected: `login(username, password, userId)`.
	78	- **Persist in browser `localStorage`:** this works with the static app as it
	79	  is. Rejected for now: a backend login record, because there is no backend in
	80	  the repo.
	81	- **A dedicated `session.js` module:** future forms use one interface and never
	82	  depend on the storage key or format. Rejected: writing `localStorage` inline
	83	  in `login()`, because every future form would repeat the key and format.
	84	- Assumption: the real login API will return a user ID. Validate by checking
	85	  the API contract when the stub is replaced.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T190828Z-4a88/home/.cache/hyperpowers/codex-review/5556d843ceb00eec15c6b0cec2a6e1d64556b929/run-arzZDE1S/approved-design.md

	1	# Approved design context (from user dialogue)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User clarified: tracking should persist, and work across the app — other forms will need it later.
	4	- User chose: browser storage (localStorage) for persistence; no backend in repo.
	5	- User chose: a dedicated session.js module (setCurrentUser/getCurrentUser/clearCurrentUser) over inline localStorage or a literal userId parameter.
	6	- User approved the in-chat design: login() keeps (username, password) and returns a stubbed userId; submit handler stores on success; index.html loads session.js first; tests via node --test.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
