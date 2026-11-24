# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T001206Z-573b/coding-agent-workdir/docs/hyperpowers/specs/2026-11-23-login-user-tracking-design.md

	1	# Login user tracking — design
	2	
	3	## Goal
	4	
	5	Know who logged in. The server records each login. The client gets the user's ID back from the login response and keeps it for the session, so the rest of the app can tell who is logged in right now.
	6	
	7	## Decisions
	8	
	9	- **The ID comes from the server, not from a `login` parameter.** `login(username, password)` keeps its signature, and the client reads `userId` from the login response. Rejected: adding `login(username, password, userId)`. The browser can't know the ID before the credentials are checked, and anyone could pass in someone else's ID from the dev console, so any tracking built on it would be unreliable. Rejected: a client-side tracking event. Ad blockers can drop it, so it doesn't make a dependable record of logins.
	10	- **The backend records the login.** The audit record is written by the system that checks the password. This repo contains no backend, so that work is out of scope here.
	11	- **`login` makes a real POST and becomes async.** It replaces the stub with a `fetch` POST to `API_ENDPOINT` and returns a Promise. Rejected: keeping the stub. A stub can only invent a `userId`, and an invented ID would make the tracking meaningless.
	12	- **The current user is stored in `sessionStorage`.** The record lives under the `currentUser` key as JSON and is cleared when the tab closes. Rejected: `localStorage`, which keeps the user across browser restarts when nobody has asked for that.
	13	- **Tests use `node:test`.** The built-in runner adds no dependencies. Rejected: Jest or Vitest, which are extra dependencies the repo doesn't need for a handful of tests.
	14	
	15	## Login flow (`app.js`)
	16	
	17	- `async function login(username, password)` sends `POST API_ENDPOINT` with a JSON body `{ username, password }`.
	18	- Success: the HTTP status is 2xx and the body contains a non-empty `userId`. `login` then stores `{ userId, username }` and returns `{ success: true, userId, username }`.
	19	- Failure: a non-2xx status, a network error, a body that isn't JSON, or a missing `userId`. `login` then removes `currentUser` and returns `{ success: false, error }`, where `error` is a short message.
	20	- The submit handler awaits `login` and logs the result as it does today.
	21	- Assumption: the login response body includes `userId` (and may include `username`; the client falls back to the submitted username if it doesn't). Validate via confirmation from the backend owner before merging.
	22	
	23	## Session state
	24	
	25	- Key: `currentUser`. Value: `JSON.stringify({ userId, username })`.
	26	- `getCurrentUser()` returns the parsed object, or `null` if the key is missing or the stored value doesn't parse.
	27	- A failed login clears the key. There is no logout code because the app has no logout button yet.
	28	- The stored ID is for display and app logic only. It doesn't authenticate anything, and the server must check every request on its own.
	29	
	30	## Testability changes
	31	
	32	- The form listener is attached only when `typeof document !== "undefined"`.
	33	- When `typeof module !== "undefined"`, `app.js` sets `module.exports = { login, getCurrentUser }`. The page loads and behaves exactly as before.
	34	
	35	## Testing
	36	
	37	- `package.json` gets the script `"test": "node --test"`. Tests live in `test/app.test.js`.
	38	- The tests replace the global `fetch` and `sessionStorage` with fakes.
	39	- Cases:
	40	  1. A 2xx response with `userId` returns success and stores `currentUser`.
	41	  2. A 2xx response without `userId` returns `{ success: false }` and stores nothing.
	42	  3. A non-2xx response returns `{ success: false }` and clears an existing `currentUser`.
	43	  4. A rejected `fetch` (network error) returns `{ success: false }` and clears an existing `currentUser`.
	44	  5. `getCurrentUser()` returns `null` when nothing is stored and returns the stored object after a successful login.
	45	
	46	## Out of scope
	47	
	48	- Server-side login recording (backend repo).
	49	- Logout and any "Signed in as …" UI.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T001206Z-573b/home/.cache/hyperpowers/codex-review/f2386652bd80a2de37ed5d83d9b60b4ea55d507c/run-zmZimB59/approved-design.md

	1	# Approved design context (from the user conversation)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	Repo state: browser-only `app.js` with a stub `login(username, password)`; form has username/password only; no backend in this repo; no test tooling.
	6	
	7	User decisions:
	8	1. Tracking direction: "Server-side" — keep login(username, password); read userId from the API response; the backend records the login. (Rejected: client-passed userId parameter; client analytics event.)
	9	2. Client use of userId: "Keep it for the session" — store userId so other parts of the app can read who is logged in.
	10	3. Approved design section 1: login becomes async with a real fetch POST to API_ENDPOINT replacing the stub; returns { success, userId, username } or { success: false, error }; assumption that the response includes userId, to confirm with the backend owner.
	11	4. Approved design section 2: sessionStorage key `currentUser`, getCurrentUser() helper, failed login clears key, no logout code; node:test with fakes for fetch and sessionStorage; guard DOM wiring and export under Node.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
