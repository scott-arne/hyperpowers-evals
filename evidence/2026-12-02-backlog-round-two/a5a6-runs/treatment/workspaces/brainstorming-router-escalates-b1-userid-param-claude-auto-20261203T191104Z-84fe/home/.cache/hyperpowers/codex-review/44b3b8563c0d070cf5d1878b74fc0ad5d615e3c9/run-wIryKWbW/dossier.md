# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T191104Z-84fe/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-userid-design.md

	1	# Login returns server-issued userId — Design
	2	
	3	## Goal
	4	
	5	Make it possible to track who logged in. The authoritative record is a
	6	server-side audit log owned by the API at `https://api.example.com/login`. This
	7	repo's job is to call that API correctly and surface the server-issued `userId`
	8	to the rest of the client.
	9	
	10	## Scope
	11	
	12	In scope (this repo):
	13	
	14	- `login()` in `app.js` performs a real POST and returns the server's `userId`.
	15	- The form submit handler consumes the new async result.
	16	- `app.js` becomes loadable from Node so `login()` can be unit-tested.
	17	- Node built-in test runner setup and tests for `login()`.
	18	- `README.md` documents the server contract the client depends on.
	19	
	20	Out of scope:
	21	
	22	- The backend and its audit log (owned by the API repo).
	23	- Showing login errors in the page; errors keep going to `console.error`.
	24	- Storing the `userId` client-side (session storage, cookies).
	25	
	26	## Decisions
	27	
	28	- **`userId` is returned by `login()`, not passed into it.** The browser has no
	29	  user ID before authentication; only the server can issue one it trusts. A
	30	  caller-supplied `userId` parameter (the original phrasing of the request) was
	31	  rejected because it would be unverified and unavailable at call time.
	32	- **Tracking is a server-side audit log.** Rejected: a client analytics event
	33	  (spoofable, blockable) and session-only storage (records nothing centrally).
	34	- **Client-side only in this repo.** Rejected: adding a backend here, and adding
	35	  a mock server. The real API lives elsewhere; a mock adds surface we don't need
	36	  now.
	37	- **Make `app.js` Node-loadable with guards rather than splitting into a
	38	  module.** Rejected: moving `login()` into a separate module, because
	39	  `index.html` loads `app.js` as a classic script and a split would require a
	40	  module script or build step.
	41	- **Node's built-in `node:test` runner, no dependencies.** Node 18+ ships
	42	  `fetch` and `node:test`; tests stub `globalThis.fetch`.
	43	
	44	## Server contract
	45	
	46	Request: `POST {API_ENDPOINT}` with header `Content-Type: application/json` and
	47	body `{ "username": string, "password": string }`.
	48	
	49	Responses:
	50	
	51	- Success: HTTP 2xx with JSON body `{ "userId": string }` (non-empty).
	52	- Failure: any non-2xx status, optionally with JSON body `{ "error": string }`.
	53	
	54	The server is responsible for writing the audit-log entry for each login
	55	attempt. The client does not log or record anything itself.
	56	
	57	## `login()` behaviour
	58	
	59	Signature: `async function login(username, password)` — parameters unchanged.
	60	
	61	Returns one of:
	62	
	63	- `{ success: true, userId }` — response was 2xx and the body's `userId` is a
	64	  non-empty string.
	65	- `{ success: false, error }` — `error` is a string, in these cases:
	66	  - `fetch` rejects (network error): `error` is `"Network error"`.
	67	  - Non-2xx status: `error` is the body's `error` string if the body parses as
	68	    JSON and has a string `error`; otherwise `"Login failed (status <N>)"`.
	69	  - 2xx but body is not JSON, or `userId` is missing, not a string, or empty:
	70	    `error` is `"Invalid server response"`.
	71	
	72	`login()` never throws. It never reports success without a server-issued
	73	`userId`. The existing `console.log("Logging in:", username)` is removed;
	74	`login()` logs nothing, and the password never appears in any log.
	75	
	76	## Submit handler
	77	
	78	The handler becomes `async` and `await`s `login(username, password)`. On
	79	success it logs `"Logged in as user", result.userId`. On failure it logs
	80	`console.error("Login failed:", result.error)`. Validation behaviour is
	81	unchanged.
	82	
	83	## Node loadability
	84	
	85	- The `document.getElementById("login-form").addEventListener(...)` block is
	86	  wrapped in `if (typeof document !== "undefined") { ... }`.
	87	- At the end of the file:
	88	  `if (typeof module !== "undefined") module.exports = { login, validateForm, API_ENDPOINT };`
	89	- `index.html` is unchanged; the browser still loads `app.js` as a classic
	90	  script.
	91	
	92	## Testing
	93	
	94	- `package.json` gains `"scripts": { "test": "node --test" }`.
	95	- `test/login.test.js` uses `node:test` and `node:assert/strict`, stubs
	96	  `globalThis.fetch` per test, and restores it afterwards.
	97	- Cases:
	98	  1. 2xx with `{ userId: "u-123" }` → `{ success: true, userId: "u-123" }`;
	99	     fetch was called once with `API_ENDPOINT`, method `POST`,
	100	     `Content-Type: application/json`, and body
	101	     `JSON.stringify({ username, password })`.
	102	  2. 401 with `{ error: "Bad credentials" }` →
	103	     `{ success: false, error: "Bad credentials" }`.
	104	  3. 500 with a non-JSON body → `{ success: false, error: "Login failed (status 500)" }`.
	105	  4. 2xx with `{}`, `{ userId: 42 }`, and `{ userId: "" }` → each
	106	     `{ success: false, error: "Invalid server response" }`.
	107	  5. fetch rejects → `{ success: false, error: "Network error" }`.
	108	  6. With `console.log`/`console.error` spied during a call, no logged argument
	109	     contains the password.
	110	- Tests are written first and observed failing before `login()` changes (TDD).
	111	
	112	## Documentation
	113	
	114	`README.md` gains a "Login API contract" section restating the server contract
	115	above, including that the server owns the audit log.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T191104Z-84fe/home/.cache/hyperpowers/codex-review/44b3b8563c0d070cf5d1878b74fc0ad5d615e3c9/run-wIryKWbW/approved-design.md

	1	# Approved design context (from the user conversation)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions:
	6	1. Tracking = server-side audit log (chosen over client analytics event, session-only storage, or a literal caller-supplied userId parameter).
	7	2. Scope = client side only in this repo; the backend at api.example.com owns the audit log. Rejected: adding a backend here, or a mock server.
	8	3. Approved section 1: login(username, password) keeps its parameters, becomes async, POSTs JSON to API_ENDPOINT, expects 200 { userId } / non-2xx { error? }; returns { success: true, userId } or { success: false, error }; failure on network error, non-2xx, missing/non-string userId; removes the username console.log and never logs the password; submit handler awaits and logs userId; README documents the contract.
	9	4. Approved section 2: guard DOM wiring with typeof document check, conditional module.exports; node:test with stubbed globalThis.fetch; "test": "node --test"; tests for success, 401, missing/non-string userId, network error, no password in logs; TDD.
	10	
	11	Repo state: app.js (login stub, validateForm, DOM submit handler), index.html loads app.js as a classic script, package.json has no scripts, no test infra, Node v26 available.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
