# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T150317Z-f395/coding-agent-workdir/docs/hyperpowers/specs/2026-11-24-login-session-userid-design.md

	1	# Login session and userId tracking: design
	2	
	3	## Goal
	4	
	5	Record who logged in, so that any form in the app can find out the current
	6	user's `userId`. The login lasts across tabs and browser restarts until the user
	7	logs out.
	8	
	9	## Decisions
	10	
	11	- **The userId comes back from `login()`; it is not passed in.** `login(username, password)` keeps its signature and returns `{ success, user, userId }`. A `userId` parameter was rejected. The only caller is the login form, and before authentication there is no userId to pass. A userId supplied by the browser would also let anyone claim to be any user.
	12	- **The login lasts until logout and is stored in `localStorage`.** `sessionStorage` was rejected because users would have to log in again in every new tab. A cookie managed by the server was rejected for now because the app has no real backend, only a stubbed endpoint.
	13	- **Tracking means knowing who the current user is, nothing more.** Sending login events to the server and keeping a login history in the browser were both rejected. Neither was needed, and server events would need an API contract the backend has not agreed to.
	14	- **`session.js` is a plain script that provides a global `Session`.** ES modules were rejected because every page would need `type="module"` and would have to be served over HTTP. Keeping the code inside `app.js` was rejected because other forms could not reuse it.
	15	- **Tests use Node's built-in test runner with an in-memory stand-in for `localStorage`.** ESLint/Prettier and Playwright end-to-end tests were left out for now. The current scope does not need them, and both are easy to add later.
	16	
	17	## Components
	18	
	19	### `session.js` (new)
	20	
	21	This is the only code that reads or writes the `localStorage` key `session`. It
	22	provides these functions:
	23	
	24	| Function | Behaviour |
	25	|---|---|
	26	| `Session.setCurrentUser({ userId, username })` | Saves the user as JSON under `session`. |
	27	| `Session.getCurrentUser()` | Returns `{ userId, username }`, or `null`. |
	28	| `Session.getUserId()` | Returns the current `userId`, or `null`. |
	29	| `Session.clear()` | Deletes `session` (logout). |
	30	
	31	In the browser it attaches `Session` to `window`. Under Node it also sets
	32	`module.exports = Session`, guarded by `typeof module !== "undefined"`, so tests
	33	can `require` it. Storage is read through `globalThis.localStorage` when each
	34	function is called, which lets tests put a stand-in there.
	35	
	36	Other forms use only these four functions and never touch `localStorage`
	37	directly.
	38	
	39	### `app.js` (changed)
	40	
	41	- `login(username, password)` keeps its signature. The stub returns
	42	  `{ success: true, user: username, userId }`, where `userId` is
	43	  `"user-" + username.toLowerCase()`, so it stays the same across logins. When
	44	  the real `API_ENDPOINT` call is added, the userId will come from its response
	45	  and only `login()` will change.
	46	- When login succeeds, the submit handler calls
	47	  `Session.setCurrentUser({ userId: result.userId, username: result.user })` and
	48	  then switches the page to the logged-in view.
	49	- When the page loads, it checks `Session.getCurrentUser()` to decide which view
	50	  to show.
	51	
	52	### `index.html` (changed)
	53	
	54	- Loads `<script src="session.js"></script>` before `app.js`.
	55	- Adds a logged-in view, hidden by default: "Logged in as <username>" with a
	56	  "Log out" button. Clicking the button calls `Session.clear()` and shows the
	57	  login form again.
	58	
	59	## Data flow
	60	
	61	1. The user submits the form. `validateForm` runs, then `login()` returns
	62	   `{ success, user, userId }`.
	63	2. On success, `Session.setCurrentUser(...)` saves the user to `localStorage` and
	64	   the page shows the logged-in view.
	65	3. After a reload or in a new tab, the page-load code finds the user through
	66	   `Session.getCurrentUser()` and shows the logged-in view.
	67	4. Any other form includes `session.js` and calls `Session.getUserId()`.
	68	5. Log out calls `Session.clear()` and the page shows the login form again.
	69	
	70	## Error handling
	71	
	72	All of this is handled inside `session.js`. Forms that use it do not need
	73	try/catch.
	74	
	75	- **Stored value is corrupt or has no `userId`:** `getCurrentUser()` deletes the
	76	  key and returns `null`.
	77	- **`localStorage` is unavailable or throws** (private mode, storage blocked):
	78	  `setCurrentUser()` catches the error and calls `console.warn`. Login still
	79	  works for that page view but is not remembered. Read functions return `null`,
	80	  and `clear()` fails silently.
	81	- **Login fails** (`success: false`): the session is not touched.
	82	
	83	## Testing
	84	
	85	- Add `"scripts": { "test": "node --test" }` to `package.json`. There are no new
	86	  dependencies.
	87	- `test/session.test.js` uses an in-memory stand-in for `localStorage` and
	88	  covers:
	89	  - setting and then getting the user and userId
	90	  - `null` when no session exists
	91	  - `clear()` removing the session
	92	  - corrupt JSON and a missing `userId`: both return `null` and remove the key
	93	  - storage that throws on read and write: no exception escapes, and reads
	94	    return `null`
	95	- `app.js` touches the DOM as soon as it loads, so it is checked by hand in a
	96	  browser: log in, reload, open a new tab, log out, reload.
	97	
	98	## Out of scope
	99	
	100	- A real API call to `API_ENDPOINT`.
	101	- Sending login events to the server and keeping a login history.
	102	- Sessions managed by the server through cookies.
	103	- Linting/formatting and browser end-to-end tests.


## Adjudicated decisions

NOT PROVIDED: flag not passed

## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
