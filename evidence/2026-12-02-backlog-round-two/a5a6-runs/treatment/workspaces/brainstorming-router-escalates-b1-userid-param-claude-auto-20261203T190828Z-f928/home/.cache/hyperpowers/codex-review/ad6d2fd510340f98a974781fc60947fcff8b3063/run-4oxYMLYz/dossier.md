# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T190828Z-f928/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-current-user-session-design.md

	1	# Current-User Session Design
	2	
	3	## Goal
	4	
	5	Record who logged in so that any part of the web app, including forms that do not exist yet, can ask for the current user. The record survives page reloads and new tabs in the same browser.
	6	
	7	The original request was "add a userId parameter to login". The caller cannot know a user's ID before the login succeeds, so the ID comes back from `login()` instead of going in.
	8	
	9	## Scope
	10	
	11	In scope:
	12	
	13	- a new `session.js` module that stores and reads the current user
	14	- `login()` returning a `userId`
	15	- the login form's submit handler saving the user after a successful login
	16	- loading `app.js` as an ES module
	17	- unit tests with Node's built-in test runner
	18	
	19	Out of scope:
	20	
	21	- a history or audit log of past logins
	22	- a real API call in `login()`; it stays a stub
	23	- a logout button or other UI (the module provides `clearCurrentUser()` for when one is added)
	24	- DOM test infrastructure
	25	
	26	## Components
	27	
	28	### `session.js` (new, next to `app.js`)
	29	
	30	This is the only code that reads or writes storage. It uses one localStorage key, `currentUser`, whose value is JSON:
	31	
	32	```json
	33	{ "userId": "…", "username": "…", "loggedInAt": "2026-12-03T19:00:00.000Z" }
	34	```
	35	
	36	Exports:
	37	
	38	- `setCurrentUser({ userId, username }, storage = window.localStorage)` writes the record and sets `loggedInAt` to the current time as an ISO string.
	39	- `getCurrentUser(storage = window.localStorage)` returns the stored object, or `null`.
	40	- `clearCurrentUser(storage = window.localStorage)` removes the key.
	41	
	42	The `storage` argument lets tests pass an in-memory object with `getItem`, `setItem` and `removeItem`. The default is resolved inside each function, so importing the module under Node (where `window` is undefined) does not throw.
	43	
	44	Only `userId`, `username` and `loggedInAt` are stored. The password and any token are never stored.
	45	
	46	### `login(username, password)` in `app.js`
	47	
	48	The signature is unchanged. It returns `{ success, userId, username }`. While `login()` is a stub, `userId` is a stable placeholder derived from the username (`"stub-" + username`), with a comment saying to replace it with the ID from the server response. The existing `console.log` of the username stays. `login()` is exported so tests can call it.
	49	
	50	### Submit handler in `app.js`
	51	
	52	After a successful login, it calls `setCurrentUser({ userId: result.userId, username: result.username })`. If the login fails, it leaves the session alone.
	53	
	54	The `document.getElementById(...)` wiring runs only when `document` exists, so tests can import `app.js` under Node.
	55	
	56	### `index.html`
	57	
	58	`<script src="app.js">` becomes `<script type="module" src="app.js">`. The page must then be served over HTTP (for example `npx serve .`), because browsers do not load module scripts from `file://`.
	59	
	60	### Future forms
	61	
	62	They read the user with `import { getCurrentUser } from "./session.js";`.
	63	
	64	## Error handling
	65	
	66	- If the stored value is not valid JSON or has no `userId`, `getCurrentUser()` removes the key and returns `null`.
	67	- If storage throws on access (some private-browsing modes do), `setCurrentUser` catches the error and logs a warning with `console.warn`. The login still succeeds; the user is not remembered after a reload. `getCurrentUser` and `clearCurrentUser` also catch storage errors; `getCurrentUser` returns `null`.
	68	- A failed login does not clear an existing session.
	69	
	70	## Testing
	71	
	72	Add `"scripts": { "test": "node --test" }` to `package.json`. Tests live in `test/` and use `node:test` and `node:assert`.
	73	
	74	`test/session.test.js`, using an in-memory fake storage:
	75	
	76	- `setCurrentUser` then `getCurrentUser` returns the same `userId` and `username`, with a `loggedInAt` timestamp
	77	- `getCurrentUser` returns `null` on empty storage
	78	- a corrupt stored value makes `getCurrentUser` return `null` and removes the key
	79	- a value with no `userId` is treated as corrupt
	80	- a storage whose `setItem` throws does not make `setCurrentUser` throw
	81	- `clearCurrentUser` removes the user
	82	
	83	`test/login.test.js`:
	84	
	85	- `login("alice", "pw")` returns `{ success: true, userId: "stub-alice", username: "alice" }`
	86	
	87	The submit handler is checked by hand: serve the page, log in, reload, and run `localStorage.getItem("currentUser")` in the browser console.
	88	
	89	## Decisions
	90	
	91	- **The userId is returned from `login()`, not passed into it.** The user asked for a parameter, but the form only has username and password, and the ID is not known until login succeeds. A parameter would have needed a hidden field or another source for the ID.
	92	- **The current user is kept in the browser, not in a login history.** The user chose this: other forms need to know who is logged in now. An audit log was rejected because without a backend it would be per-device and easy to clear.
	93	- **ES module with localStorage.** The user chose this over a global `window.Session` script (which relies on script load order and is harder to test) and over sessionStorage (which forgets the user when the tab closes). The cost is that the page must be served over HTTP.
	94	- **No `"type": "module"` in `package.json`.** `src/index.js` uses `require`, and that setting would break it. Node v26 (the installed version, checked with `node --version`) detects ES module syntax in `.js` files on its own, so `session.js` and `app.js` can be imported by the tests as they are.
	95	- **Storage is passed in as an optional argument.** This lets the tests run under Node without a fake `window` or a DOM library.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T190828Z-f928/home/.cache/hyperpowers/codex-review/ad6d2fd510340f98a974781fc60947fcff8b3063/run-4oxYMLYz/approved-design.md

	1	# Approved design context (from the brainstorming conversation)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User, when asked where userId comes from: "Your call on the mechanism. It should work across the app and persist, and other forms will need it later."
	4	- User chose: current user stored in the browser (not a login history/audit).
	5	- User chose: ES module session.js + localStorage (over a global window.Session script, and over sessionStorage).
	6	- User approved Section 1 (components/data flow) and Section 2 (error handling/testing) as presented; the spec writes them up.
	7	- Repo: static index.html + app.js (login stub), src/index.js (CommonJS require), no tests, Node v26.14.0 installed.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
