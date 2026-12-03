# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T190828Z-0d72/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-user-tracking-design.md

	1	# Login user tracking: design
	2	
	3	## Goal
	4	
	5	Know which user logged in. The login API identifies the user and records the login on the server. The client reads the server's `userId` from the login response and reports it to the caller.
	6	
	7	## Decisions
	8	
	9	- **Server records the login; the client only reads the userId.** Chosen: the login API at `API_ENDPOINT` returns `{ userId }` and records the login on its side. Rejected: a separate `/login-events` endpoint the client POSTs to after login, because it adds a request, needs a new backend contract, and a browser can send a fake event. Rejected: a backend in this repo, because it adds a new server for a goal the existing API can meet. Rejected: localStorage, because it records logins only on one browser.
	10	- **No userId parameter on login().** Chosen: `login(username, password)` keeps its arguments and returns `userId`. Rejected: `login(username, password, userId)`, because the caller does not know the ID before login, and accepting a caller-supplied ID lets anyone claim any identity.
	11	- **Real fetch replaces the stub.** Chosen: `login()` POSTs to `API_ENDPOINT`. Rejected: a stub that returns a fake `userId`, because it records nothing. Cost: the demo page shows a network error until a real endpoint answers at `API_ENDPOINT`.
	12	- **A response without userId is a failed login.** Chosen: return `{ success: false, error }`. Rejected: treating it as success with `userId: undefined`, because that lets logins succeed without being tracked.
	13	- **Tests use node:test with a mocked fetch.** Chosen: Node's built-in runner, no dependencies. Rejected: adding Jest or jsdom, because one function under test does not need them.
	14	
	15	## Interface
	16	
	17	```js
	18	async function login(username, password)
	19	// success: { success: true, userId, username }
	20	// failure: { success: false, error }   // error is a string
	21	```
	22	
	23	Request: `POST API_ENDPOINT` with header `Content-Type: application/json` and body `{"username": ..., "password": ...}`.
	24	
	25	Assumption: the login API returns HTTP 2xx with a JSON body containing `userId` (string or number) on success, and records the login server-side. Validate via confirmation from the API owner before deploying.
	26	
	27	## Behavior
	28	
	29	| Case | Result |
	30	|---|---|
	31	| 2xx, body has `userId` | `{ success: true, userId, username }` |
	32	| 2xx, body lacks `userId` | `{ success: false, error: "Login response missing userId" }` |
	33	| Non-2xx status | `{ success: false, error: "Login failed: HTTP <status>" }` |
	34	| `fetch` rejects or body is not JSON | `{ success: false, error: <message> }` |
	35	
	36	`login()` never throws. The password is never logged.
	37	
	38	## Changes
	39	
	40	- `app.js`: `login()` becomes async and calls `fetch` as above. The submit handler awaits it, logs `"Logged in as user <userId>"` on success and logs the error with `console.error` on failure. The DOM wiring runs only when `document` exists, and `login` is exported with `module.exports` when `module` exists, so Node can load the file. The browser still loads it with the plain `<script>` tag.
	41	- `test/login.test.js`: `node:test` cases for each row of the Behavior table, with `globalThis.fetch` replaced by a stub. One case checks the request method, URL, headers, and body.
	42	- `package.json`: add `"scripts": { "test": "node --test" }`.
	43	
	44	`index.html` and `src/` are unchanged.
	45	
	46	## Out of scope
	47	
	48	Session handling, storing a token, showing the result in the page, and the server-side record of the login.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T190828Z-0d72/home/.cache/hyperpowers/codex-review/6ad382e1bb3a43cc01704673900cc3a990b4bb2c/run-MBPLObdI/approved-design.md

	1	# Approved design context (from user session)
	2	Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	User decisions:
	4	1. Tracking destination: send to backend (not return-only, not localStorage, not a literal parameter).
	5	2. Mechanism: the login API returns userId and records the login server-side; client reads userId from response. No separate event endpoint, no backend in this repo.
	6	3. Design approved with real fetch replacing the stub (demo shows network error until a real endpoint exists); missing userId = failure; node:test with mocked fetch.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
