# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T193015Z-1195/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-current-user-session-design.md

	1	# Current User Session Design
	2	
	3	## Goal
	4	
	5	After a successful login, the webapp records the logged-in user's ID so that any page or form can find out who is logged in. The ID lasts until the browser tab closes.
	6	
	7	## Context
	8	
	9	The app is plain browser JavaScript with no build step and no backend. `index.html` loads `app.js` with a `<script>` tag. `app.js` defines a stub `login(username, password)` and wires it to the `#login-form` submit event. The repo has no test setup.
	10	
	11	## Design
	12	
	13	### `session.js` (new)
	14	
	15	A classic script that defines one global object, `Session`:
	16	
	17	- `setCurrentUser(userId)`: writes `userId` to `sessionStorage` under the key `"currentUserId"`.
	18	- `getCurrentUserId()`: returns the stored string, or `null` when nothing is stored.
	19	- `clearCurrentUser()`: removes the key. Nothing calls it yet; it exists so a later logout has one function to call.
	20	
	21	The storage key lives only in this file. Other code goes through `Session` and never touches `sessionStorage` directly.
	22	
	23	Each function wraps its `sessionStorage` call in `try/catch`. When storage throws (some private-browsing modes block it), `setCurrentUser` and `clearCurrentUser` do nothing and `getCurrentUserId` returns `null`, so the app behaves as if nobody is logged in.
	24	
	25	`Session` takes its storage from a factory, `createSession(storage)`, so tests can pass a fake. In the browser the global is `createSession(window.sessionStorage)`, with the `window.sessionStorage` access itself inside a `try/catch`. At the end of the file, `if (typeof module !== "undefined") module.exports = { createSession };` makes the factory loadable from Node without affecting the browser.
	26	
	27	### `login()` in `app.js`
	28	
	29	The signature stays `login(username, password)`. It returns `{ success, userId, user }`. Until a real API exists, the stub sets `userId` to `username`, with a comment saying the real value will come from the API response.
	30	
	31	### Form submit handler in `app.js`
	32	
	33	When `result.success` is true, the handler calls `Session.setCurrentUser(result.userId)` and logs the userId to the console.
	34	
	35	### `index.html`
	36	
	37	Adds `<script src="session.js"></script>` before the `app.js` tag.
	38	
	39	## Testing
	40	
	41	- Add Node's built-in test runner, with no new dependencies: `test/session.test.js`, run by `npm test` (`"test": "node --test"` in `package.json`).
	42	- Unit tests for `createSession` against an in-memory fake storage:
	43	  - `setCurrentUser` then `getCurrentUserId` returns the same ID.
	44	  - `getCurrentUserId` on empty storage returns `null`.
	45	  - `clearCurrentUser` after a set makes `getCurrentUserId` return `null`.
	46	  - With a storage whose methods throw, all three functions return without throwing and `getCurrentUserId` returns `null`.
	47	- Manual browser check: open `index.html`, submit the form, and confirm `sessionStorage.getItem("currentUserId")` in the console returns the username and the console shows the login log line. Reload the page and confirm it is still set.
	48	
	49	## Out of Scope
	50	
	51	- A login event log or analytics hook.
	52	- A logout button or UI that calls `clearCurrentUser`.
	53	- Real API calls and server sessions.
	54	
	55	## Decisions
	56	
	57	- **Return the userId from `login()`.** The user's identity is known only after login succeeds, so `login()` returns it. A `userId` parameter was rejected because the form has no userId to pass and a value supplied by the client can be faked.
	58	- **Store it in `sessionStorage`.** The ID survives reloads and page changes and is cleared when the tab closes. `localStorage` was rejected because it lingers on shared machines; a server session was rejected because there is no backend.
	59	- **Separate `session.js` loaded as a classic script.** Any future page includes it and calls `Session`. Putting it in `app.js` was rejected because `app.js` attaches a listener to `#login-form` and would fail on pages without that form. Converting to ES modules was rejected because it changes how every script loads and breaks loading from `file://`.
	60	- **Track the current user only.** No login event log; nobody has asked for one yet.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T193015Z-1195/home/.cache/hyperpowers/codex-review/ab38ec2e6afb71ae46a6ca93f148dd088f63d471/run-oSLCwsmM/approved-design.md

	1	# Approved design context
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions during brainstorming:
	6	1. userId source: login() returns the userId rather than taking it as a parameter. The user added: "It should work across the app and persist; other forms will need it later."
	7	2. Persistence: sessionStorage (lasts until the tab closes).
	8	3. Tracking scope: current user only; no login event log.
	9	4. Structure: separate session.js loaded as a classic script before app.js, exposing a Session object (setCurrentUser, getCurrentUserId, clearCurrentUser). Tests with Node's built-in test runner against a fake storage. User approved this design.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
