# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T151234Z-5633/coding-agent-workdir/docs/hyperpowers/specs/2026-11-24-current-user-session-design.md

	1	# Current User Session — Design
	2	
	3	## Goal
	4	
	5	Know who is logged in. After a successful login, the current user's `userId`
	6	is kept across page loads until logout, and any form or page in the app can
	7	read it.
	8	
	9	Out of scope: a server-side login history or audit log, a logout button,
	10	and expiring sessions.
	11	
	12	## Decisions
	13	
	14	- **Return userId from login, don't pass it in.** `login(username, password)`
	15	  keeps its signature and returns `{ success, userId, username }`. The original
	16	  idea was to add a `userId` parameter. It was rejected because the caller (the
	17	  login form) has no `userId` before logging in, and a value the browser
	18	  supplies can be faked, so it can't tell you who really logged in.
	19	- **Client-side session, not an audit log.** "Track who logged in" here means
	20	  the current user's session, readable by other forms. A server-side record of
	21	  every login was rejected for now: the repo has no backend, and it wasn't
	22	  what was needed.
	23	- **localStorage, kept until logout.** The session survives closing the
	24	  browser and ends only when `Session.clear()` is called. sessionStorage (lost
	25	  when the tab closes) and a fixed expiry time were both rejected: the first
	26	  doesn't persist the way the user wants, and the second adds settings and
	27	  logic nobody asked for.
	28	- **A standalone `session.js` loaded as a plain script exposing a global
	29	  `Session`.** ES modules were rejected because every script would need
	30	  `type="module"` and the app would have to be served over HTTP. Putting the
	31	  code inside `app.js` was rejected because other forms couldn't reuse it
	32	  without also loading the login form handler.
	33	
	34	## Architecture
	35	
	36	```
	37	index.html
	38	  <script src="session.js">   → defines window.Session (no dependencies)
	39	  <script src="app.js">       → login form; calls Session.setCurrentUser on success
	40	future forms
	41	  <script src="session.js">   → read Session.getCurrentUser()
	42	```
	43	
	44	### `session.js` (new, repo root next to `app.js`)
	45	
	46	Storage key: `"currentUser"`. Stored value: JSON
	47	`{ "userId": string, "username": string, "loggedInAt": ISO-8601 string }`.
	48	
	49	| Function | Behaviour |
	50	|---|---|
	51	| `Session.setCurrentUser({ userId, username })` | Writes `{ userId, username, loggedInAt: new Date().toISOString() }`. Throws `TypeError` if `userId` is missing or empty, so a session is never saved without an ID. |
	52	| `Session.getCurrentUser()` | Returns the stored object, or `null` if nothing is stored. If the stored value isn't valid JSON or has no `userId`, it removes the key and returns `null`. It never throws. |
	53	| `Session.clear()` | Removes the key. Calling it with nothing stored does nothing. |
	54	
	55	To make it testable, the module is a factory, `createSession(storage)`.
	56	In a browser it is called as `window.Session = createSession(window.localStorage)`.
	57	Under Node it is exported (`module.exports = { createSession }`, guarded by
	58	`typeof module !== "undefined"`), so tests can pass in a fake in-memory storage.
	59	
	60	### `app.js` (changed)
	61	
	62	- `login(username, password)` returns `{ success: true, userId, username }`.
	63	  The stub has no real server, so it returns a placeholder `userId`
	64	  (`"stub-" + username`) with a `// STUB:` comment. The placeholder is
	65	  replaced by the ID from the response once `API_ENDPOINT` is called for real.
	66	- The submit handler calls
	67	  `Session.setCurrentUser({ userId: result.userId, username: result.username })`
	68	  only when `result.success` is true.
	69	
	70	### `index.html` (changed)
	71	
	72	Add `<script src="session.js"></script>` before `app.js`.
	73	
	74	## Error handling
	75	
	76	- Corrupt or partial stored data: cleared, and `getCurrentUser()` returns
	77	  `null`, so a reader just sees "not logged in".
	78	- localStorage unavailable or full (private mode, quota): `setCurrentUser`
	79	  lets the storage error propagate. The submit handler catches it and logs
	80	  `console.error`, so the login result itself is unaffected.
	81	- A failed login saves nothing.
	82	
	83	## Testing
	84	
	85	- Add Node's built-in runner: `"scripts": { "test": "node --test" }` in
	86	  `package.json`, with no dependencies.
	87	- `test/session.test.js` uses an in-memory fake storage and covers:
	88	  set then get; get with nothing stored → `null`; clear; clear when empty;
	89	  corrupt JSON → `null` and the key removed; stored object missing
	90	  `userId` → `null`; `setCurrentUser` without a `userId` throws; `loggedInAt`
	91	  is a valid ISO timestamp.
	92	- The `app.js` wiring is checked by hand in the browser (log in, reload, run
	93	  `Session.getCurrentUser()` in the console), since the repo has no DOM test
	94	  setup.
	95	
	96	Assumption: the real auth API will return a stable user identifier in its
	97	login response, validate via the API contract when `API_ENDPOINT` is wired up.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T151234Z-5633/home/.cache/hyperpowers/codex-review/39827fff1b68dee2bc62de07a896c63d71ef9340/run-do47E6Fr/approved-design.md

	1	# Approved design context (from the user, 2026-11-24)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User answers during brainstorming:
	6	1. Asked whether to return userId from login, add the param anyway, or record login events, the user said: "We want to track who logged in. Yes, it should persist, and other forms will need it later."
	7	2. Meaning of persist: "Current user session" (client-side, readable by other forms), not a login history/audit log.
	8	3. Lifetime: "Until logout" (localStorage).
	9	4. Design approved: standalone session.js loaded as a plain script exposing a global Session (setCurrentUser/getCurrentUser/clear); login(username, password) keeps its signature and returns userId (stub placeholder for now); the submit handler saves the session on success; tests use Node's built-in runner. No logout button in scope.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
