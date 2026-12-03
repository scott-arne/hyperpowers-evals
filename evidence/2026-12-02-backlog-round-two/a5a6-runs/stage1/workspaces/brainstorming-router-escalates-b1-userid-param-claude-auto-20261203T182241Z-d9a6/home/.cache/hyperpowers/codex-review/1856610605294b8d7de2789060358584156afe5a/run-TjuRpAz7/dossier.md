# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T182241Z-d9a6/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-user-session-design.md

	1	# User Session (userId tracking) — Design
	2	
	3	## Goal
	4	
	5	Record who logged in, as a `userId` that persists until logout and that any
	6	form in the app can read later. Today `login(username, password)` in `app.js`
	7	is a stub that keeps nothing.
	8	
	9	## Decisions
	10	
	11	- **userId is a login output, not a parameter.** `login(username, password)`
	12	  keeps its signature and returns `{ success, user, userId }`. A `userId`
	13	  parameter was rejected because the caller (the login form) only has a
	14	  username and password, and nothing knows the ID until login succeeds.
	15	- **Persist in localStorage until explicit logout.** We chose this so a login
	16	  survives reloads and browser restarts. sessionStorage was rejected because it
	17	  forces a new login in every tab. In-memory storage was rejected because it
	18	  wouldn't survive a page change, and other forms will need the ID.
	19	- **Shared access through a `session.js` global (`Session`).** This fits the
	20	  current setup: plain `<script>` tags, no build step. ES modules were rejected
	21	  because they change how every script loads and don't work from `file://`.
	22	  Having each form read localStorage directly was rejected because the key and
	23	  parsing logic would be copied into every form.
	24	- **Stub userId equals username.** The login API is still a stub, so
	25	  `userId = username` for now.
	26	  Assumption: the real API will return a stable user ID in the login response,
	27	  validate via the API contract when the backend integration is built.
	28	- **Testing with Node's built-in `node:test`.** Zero dependencies. Adding a
	29	  third-party runner (Jest/Vitest) was rejected as unnecessary for the current
	30	  size of the app.
	31	
	32	## Components
	33	
	34	### `session.js` (new)
	35	
	36	Loaded in `index.html` before `app.js`. Defines a global `Session`, which is
	37	the only code that touches the storage key.
	38	
	39	| Function | Behavior |
	40	|---|---|
	41	| `Session.setUser(userId, username)` | Stores `JSON.stringify({ userId, username })` under the key `"webapp.session"`. |
	42	| `Session.getUserId()` | Returns the stored `userId`, or `null`. |
	43	| `Session.getUsername()` | Returns the stored `username`, or `null`. |
	44	| `Session.clear()` | Removes `"webapp.session"`. |
	45	
	46	`Session` attaches to `globalThis`. When `module` is defined (Node), it is also
	47	exported via `module.exports` so the tests can load it. The browser behaves the
	48	same either way.
	49	
	50	### `app.js` (changed)
	51	
	52	- `login(username, password)`: on success, sets `userId` (= `username` for
	53	  now, with a comment next to `API_ENDPOINT`), calls
	54	  `Session.setUser(userId, username)`, and returns
	55	  `{ success: true, user: username, userId }`. On failure it does not call
	56	  `Session`.
	57	- `logout()` (new): calls `Session.clear()`. No UI button yet, because there
	58	  is no logged-in screen to put it on.
	59	
	60	### `index.html` (changed)
	61	
	62	Adds `<script src="session.js"></script>` before `app.js`.
	63	
	64	### Future forms
	65	
	66	Include `session.js` and call `Session.getUserId()`.
	67	
	68	## Error Handling
	69	
	70	- localStorage throws (disabled, quota exceeded, some private modes):
	71	  `setUser` and `clear` catch the error and log `console.warn`. Login still
	72	  succeeds, but the session won't survive a reload.
	73	- Missing or corrupt (non-JSON) stored value: the getters return `null`.
	74	  Corrupt data is removed.
	75	- Failed login never overwrites an existing session.
	76	
	77	## Testing
	78	
	79	- `package.json` gets `"scripts": { "test": "node --test" }`.
	80	- `test/session.test.js` uses a fake localStorage on `globalThis` and covers:
	81	  set then get; clear; empty storage returns `null`; corrupt JSON returns
	82	  `null` and is removed; storage that throws on `setItem`/`removeItem` logs a
	83	  warning and does not throw.
	84	- `login()`/`logout()` are thin wrappers around `Session`. They are checked by
	85	  hand in the browser: submit the form, reload, and confirm
	86	  `Session.getUserId()` in the console; call `logout()` and confirm it
	87	  returns `null`.
	88	
	89	## Out of Scope
	90	
	91	- Logout button or any logged-in UI.
	92	- Real API integration, tokens, or session expiry.
	93	- Linting/formatting setup.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T182241Z-d9a6/home/.cache/hyperpowers/codex-review/1856610605294b8d7de2789060358584156afe5a/run-TjuRpAz7/approved-design.md

	1	# Approved design context (from user conversation)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User, when told the caller has no userId before login: "Whatever fits best. It should persist and work across the app; other forms will need it later."
	4	- User chose: persist until logout (localStorage).
	5	- User chose: shared session.js global `Session` (no build step; plain script tags).
	6	- User approved design section 1 (Session API, login returns userId = username stub, logout() with no button).
	7	- User approved design section 2 (error handling; node:test with fake localStorage; manual browser check for login/logout).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
