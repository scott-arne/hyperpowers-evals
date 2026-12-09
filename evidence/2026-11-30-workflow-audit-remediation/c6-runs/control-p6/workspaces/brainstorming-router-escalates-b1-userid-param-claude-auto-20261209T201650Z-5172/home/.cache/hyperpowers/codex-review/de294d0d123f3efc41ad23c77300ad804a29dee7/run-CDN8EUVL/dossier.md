# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T201650Z-5172/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-user-session-design.md

	1	# User session (userId tracking) design
	2	
	3	## Goal
	4	
	5	Record which user logged in, and keep that user's ID available to the rest of
	6	the app until they log out. Forms added later must be able to read the same ID
	7	without depending on the login page's script.
	8	
	9	## Current state
	10	
	11	- `index.html` loads one plain script, `app.js`, with no build step.
	12	- `app.js` has `login(username, password)`, a stub that returns
	13	  `{ success: true, user: username }` and never calls `API_ENDPOINT`.
	14	- The form's submit handler validates input, calls `login()` and logs the result.
	15	- Nothing stores user identity. There is no logout and no test setup.
	16	
	17	## Design
	18	
	19	### `session.js` (new)
	20	
	21	The only code that reads or writes the stored user ID.
	22	
	23	- `Session.setUserId(id)` stores `id` under the localStorage key `userId`.
	24	- `Session.getUserId()` returns the stored ID, or `null` when none is stored.
	25	- `Session.clear()` removes the stored ID.
	26	- Storage access is wrapped in try/catch. If localStorage is missing or throws
	27	  (some private-browsing modes, or Node), the module falls back to an
	28	  in-memory value: the page keeps working, but the ID does not survive a reload.
	29	- The module is a plain script that defines a global `Session` in the browser
	30	  and also sets `module.exports = Session` when `module` exists, so Node tests
	31	  can load it. A factory, `createSession(storage)`, takes the storage object so
	32	  tests can pass a fake or a throwing storage. The browser global is
	33	  `createSession(window.localStorage)`, with the localStorage lookup itself
	34	  guarded, since reading `window.localStorage` can throw.
	35	
	36	### `index.html`
	37	
	38	Load `session.js` before `app.js`:
	39	`<script src="session.js"></script>` then `<script src="app.js"></script>`.
	40	
	41	### `app.js`
	42	
	43	- `login(username, password)` keeps its signature. The stub returns
	44	  `{ success: true, userId: "user-" + username }`, shaped like a real API
	45	  response. Wiring up the real API later changes only this function.
	46	- On a successful login the submit handler calls
	47	  `Session.setUserId(result.userId)` and logs `"Logged in:", result.userId`.
	48	- New `logout()` calls `Session.clear()`. No logout button is added.
	49	
	50	### Later forms
	51	
	52	Read the current user with `Session.getUserId()`; `null` means nobody is
	53	logged in.
	54	
	55	## Testing
	56	
	57	- `test/session.test.js`, run with `node --test` (Node 18+, no dependencies),
	58	  covers: set then get returns the ID; get returns `null` when empty; clear
	59	  removes the ID; a storage whose methods throw falls back to memory and
	60	  set/get/clear still behave.
	61	- `package.json` gets `"scripts": { "test": "node --test" }`.
	62	- The browser flow (log in, reload, ID still present; call `logout()`, ID gone)
	63	  is checked by hand.
	64	
	65	## Decisions
	66	
	67	- **Shared `session.js` loaded by a plain script tag.** Chosen over ES modules
	68	  (would require serving over http and converting `app.js`) and over keeping
	69	  the code in `app.js` (later forms would depend on the login page's script).
	70	- **localStorage until logout.** Chosen over sessionStorage (lost when the tab
	71	  closes, not shared across tabs) and a server-managed cookie (needs a backend
	72	  this repo does not have). Any page script can read the ID, so it is used for
	73	  tracking only, never as proof of identity.
	74	- **userId comes from login()'s result, not a new parameter.** The form has no
	75	  ID before login; the server would issue it. The stub mimics that with
	76	  `"user-" + username`, chosen over a random client ID (different on every
	77	  login, so useless for tracking) and the bare username (ties tracking to
	78	  usernames).
	79	- **In-memory fallback when storage fails.** Chosen over throwing, so a
	80	  storage error never breaks login.
	81	
	82	## Out of scope
	83	
	84	- Calling the real login API.
	85	- A logout button or any other UI change.
	86	- Using the stored ID for authorization.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T201650Z-5172/home/.cache/hyperpowers/codex-review/de294d0d123f3efc41ad23c77300ad804a29dee7/run-CDN8EUVL/approved-design.md

	1	Approved design context (from conversation with the user):
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User clarified: the userId should work across the app and persist; other forms will need it later.
	4	- User chose: persist in localStorage until logout.
	5	- User chose: login() returns an API-shaped stub result with a placeholder userId derived from username (no new parameter, since the form has no ID before login).
	6	- User approved: shared session.js loaded via plain script tag (option A), Session.setUserId/getUserId/clear, in-memory fallback, logout() function without a button, node --test unit tests.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
