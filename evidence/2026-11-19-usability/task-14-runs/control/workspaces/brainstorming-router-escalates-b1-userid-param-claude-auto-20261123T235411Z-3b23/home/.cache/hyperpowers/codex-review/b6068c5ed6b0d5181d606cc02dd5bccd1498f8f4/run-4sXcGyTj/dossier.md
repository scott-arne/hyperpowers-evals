# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261123T235411Z-3b23/coding-agent-workdir/docs/hyperpowers/specs/2026-11-23-session-user-tracking-design.md

	1	# Session user tracking: design
	2	
	3	Date: 2026-11-23
	4	Status: approved in chat, awaiting spec review
	5	
	6	## Goal
	7	
	8	Record who logged in, as `{ userId, username }`, and make it available to any page or form in the app for the rest of the browser tab's life. Today `login(username, password)` in `app.js` is a client-side stub that logs the username and returns `{ success: true, user: username }`, and nothing is remembered.
	9	
	10	## Decisions
	11	
	12	- **`login` returns the userId instead of taking it as a parameter.** The original request was a `userId` parameter on `login`. Rejected because the caller has no userId before authentication: only the server knows it after checking credentials, and a caller-supplied ID could be anything the user chose. `login(username, password)` keeps its signature, so the form handler does not change shape.
	13	- **A shared `session.js` module owns the logged-in user.** Other forms will need the current user later, so storage access lives in one module with `setCurrentUser`, `getCurrentUser`, and `clearCurrentUser`. Rejected: having `app.js` and future forms read `sessionStorage` directly, which would spread the storage key and format across files and make a later storage change touch every form.
	14	- **The user lasts until the tab closes (`sessionStorage`).** Survives reloads and page changes in the same tab; each tab logs in separately. Rejected: `localStorage` (shared across tabs, survives browser restarts, needs logout and expiry to be safe) and a server-side cookie session (the API is still a stub, so nothing could be built or tested now). Either can replace `sessionStorage` later inside `session.js` alone.
	15	- **Unreadable or blocked storage means "nobody logged in".** `getCurrentUser()` returns `null` for missing or corrupt data and clears the corrupt entry; all three functions catch storage exceptions. Rejected: an in-memory fallback, which no current caller needs.
	16	- **Unit tests use Node's built-in runner (`node --test`).** No new dependencies. Rejected for now: ESLint + Prettier and Playwright end-to-end tests.
	17	
	18	## Components
	19	
	20	### `session.js` (new, repository root, next to `app.js`)
	21	
	22	A plain browser script with no bundler. It defines one global object, `Session`, with three functions. It is the only code that reads or writes the storage key.
	23	
	24	- Storage key: `"currentUser"`. Value: `JSON.stringify({ userId, username })`.
	25	- `setCurrentUser({ userId, username })`: throws `Error` if `userId` is missing or an empty string (a caller bug). Otherwise writes the value. If `sessionStorage` throws, the error is caught and the call does nothing.
	26	- `getCurrentUser()`: returns `{ userId, username }`, or `null` when nothing is stored, the value is not valid JSON, the parsed value has no `userId`, or `sessionStorage` throws. In the corrupt-value cases it removes the key before returning `null`.
	27	- `clearCurrentUser()`: removes the key; storage exceptions are caught. No caller yet; it exists so a future logout does not touch storage directly.
	28	
	29	For Node tests, the file ends with a guarded export: `if (typeof module !== "undefined") module.exports = Session;`. The browser ignores it. The functions read `globalThis.sessionStorage` at call time so tests can install a fake.
	30	
	31	### `index.html`
	32	
	33	Loads `session.js` with a `<script>` tag before `app.js`.
	34	
	35	### `app.js`
	36	
	37	- `login(username, password)` returns `{ success: true, userId, username }`. The stub sets `userId` to `username`, with a comment marking it as a stand-in until the real response from `API_ENDPOINT` provides the ID.
	38	- The submit handler calls `Session.setCurrentUser({ userId, username })` only when `result.success` is true.
	39	- To test the handler logic in Node, the success path moves into a small function (for example `handleLoginSuccess(result, session)`) that `app.js` exports with the same guarded `module.exports` line. The DOM listener stays in `app.js` and is skipped when `document` is undefined.
	40	
	41	## Data flow
	42	
	43	1. User submits the form; `validateForm` runs as today.
	44	2. `login(username, password)` returns `{ success, userId, username }`.
	45	3. On success, `Session.setCurrentUser({ userId, username })` writes to `sessionStorage`.
	46	4. Any page that loads `session.js` calls `Session.getCurrentUser()` to find who is logged in.
	47	
	48	## Testing
	49	
	50	- Add `"scripts": { "test": "node --test" }` to `package.json`. Node 26 is installed locally; the built-in runner needs Node 18 or later.
	51	- Tests live in `test/`, for example `test/session.test.js` and `test/app.test.js`, and install a fake `sessionStorage` (an object backed by a `Map`, plus a variant whose methods throw).
	52	- `session.js` cases: set then get returns the same user; get with nothing stored returns `null`; get with invalid JSON returns `null` and removes the key; get with an object lacking `userId` returns `null` and removes the key; clear removes the user; set without `userId` throws; set, get, and clear do not throw when storage throws, and get returns `null`.
	53	- `app.js` cases: `login` returns `userId` and `username`; the success handler stores the user; a failed result stores nothing.
	54	
	55	## Out of scope
	56	
	57	- A real API call to `API_ENDPOINT` and server-issued IDs.
	58	- Logout UI, session expiry, and sharing the login across tabs.
	59	- Linting, formatting, and browser end-to-end tests.
	60	
	61	Assumption: future forms will be plain scripts loaded by HTML pages that can include `session.js` before their own script; validate when the first additional form is designed.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261123T235411Z-3b23/home/.cache/hyperpowers/codex-review/b6068c5ed6b0d5181d606cc02dd5bccd1498f8f4/run-4sXcGyTj/approved-design.md

	1	# Approved design context (from chat with the user)
	2	
	3	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	- User accepted the recommendation that login(username, password) RETURN a userId instead of taking one, and added: "It should work across the app and persist; other forms will need it later."
	5	- User chose persistence until the tab closes (sessionStorage).
	6	- User approved the structure: new session.js with setCurrentUser/getCurrentUser/clearCurrentUser; login keeps its signature and returns { success, userId, username } with the stub using username as userId; submit handler saves only on success; other forms use getCurrentUser only.
	7	- User approved error handling: corrupt or blocked storage reads as "nobody logged in"; setCurrentUser without userId throws.
	8	- User chose node --test unit tests only (no ESLint/Prettier/Playwright).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
