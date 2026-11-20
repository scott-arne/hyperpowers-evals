# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T202252Z-de79/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-userid-session-design.md

	1	# Login userId and Session Design
	2	
	3	## Goal
	4	
	5	Record which user logged in. After a successful login the app saves the
	6	user's ID, keeps it until logout, and exposes it to any part of the app,
	7	including forms that don't exist yet.
	8	
	9	## Decisions
	10	
	11	- **The userId comes from the login API response.** `login()` reads
	12	  `userId` from the server's response. Rejected: a `userId` argument to
	13	  `login()` (the browser has no ID before login, and nothing in the app
	14	  could supply one), an ID generated in the browser (identifies a browser,
	15	  not a person), a form field (users can type anything), and reusing the
	16	  username (breaks if usernames change or repeat).
	17	- **A shared `session.js` module owns the stored ID.** It is the only code
	18	  that touches storage. Rejected: having `login()` write to localStorage
	19	  and each form read it directly, which spreads the storage key and logic
	20	  across every form.
	21	- **The ID lasts until logout, in localStorage.** Rejected: sessionStorage
	22	  (users would log in again in every tab) and memory only (lost on
	23	  refresh).
	24	- **`login()` keeps its `(username, password)` arguments and becomes
	25	  async.** It returns a Promise of `{ success: true, userId }` or
	26	  `{ success: false, error }`.
	27	- **Unit tests use Node's built-in runner (`node --test`).** No
	28	  dependencies. Linting and end-to-end tests are out of scope.
	29	
	30	## Architecture
	31	
	32	```
	33	index.html
	34	  ├── session.js   (new: owns the stored userId)
	35	  └── app.js       (login, logout, form handler; uses session.js)
	36	```
	37	
	38	`index.html` loads `session.js` before `app.js`. Both files stay plain
	39	browser scripts with no bundler. So that Node tests can load them, each
	40	file ends with `if (typeof module !== "undefined") module.exports = {...}`,
	41	and `app.js` attaches its form handler only when `document` exists.
	42	
	43	## Components
	44	
	45	### session.js
	46	
	47	| Function | Behavior |
	48	|---|---|
	49	| `setUserId(id)` | Stores `id` under the localStorage key `userId`. |
	50	| `getUserId()` | Returns the stored ID, or `null` if none. |
	51	| `clearSession()` | Removes the stored ID. |
	52	| `isLoggedIn()` | Returns `getUserId() !== null`. |
	53	
	54	If localStorage throws (for example, private browsing that blocks writes),
	55	`session.js` keeps the ID in a module-level variable instead. Login still
	56	works for that page load, but the ID won't survive a refresh.
	57	
	58	### app.js
	59	
	60	- `async login(username, password)`: POSTs `{ username, password }` as
	61	  JSON to `API_ENDPOINT`. On a 2xx response whose JSON has a non-empty
	62	  `userId`, it calls `setUserId(userId)` and returns
	63	  `{ success: true, userId }`. Anything else returns
	64	  `{ success: false, error }` and stores nothing.
	65	- `logout()`: calls `clearSession()`. No logout button in this change.
	66	- Form submit handler: awaits `login()`, disables the submit button while
	67	  the request is in flight, and logs the result. Failures go to
	68	  `console.error`, as validation errors already do.
	69	
	70	### Stub until the API exists
	71	
	72	There is no real API yet, so `login()` takes its request function from a
	73	`loginRequest` variable that defaults to a stub. The stub resolves to
	74	`{ ok: true, json: () => ({ userId: "stub-<username>" }) }`. Swapping in
	75	`fetch` later is a one-line change. Tests replace `loginRequest` with
	76	their own fakes.
	77	
	78	Assumption: the real API responds with JSON `{ "userId": "<string>" }` on
	79	success, validate via the API's documentation or its owner before
	80	replacing the stub with `fetch`.
	81	
	82	## Error handling
	83	
	84	| Case | Result |
	85	|---|---|
	86	| Network error (request rejects) | `{ success: false, error: <message> }`, nothing stored |
	87	| Non-2xx response | `{ success: false, error: "Login failed (<status>)" }`, nothing stored |
	88	| 2xx without a `userId`, or an empty one | `{ success: false, error: "Missing userId in response" }`, nothing stored |
	89	| localStorage throws | In-memory fallback, as described above |
	90	| Double submit | Button disabled until `login()` settles |
	91	
	92	## Testing
	93	
	94	`package.json` gets `"scripts": { "test": "node --test" }`. Tests live in
	95	`test/` and use a fake localStorage object installed on `globalThis`.
	96	
	97	- `test/session.test.js`: set, get, clear and `isLoggedIn` round trip;
	98	  `getUserId()` returns `null` when empty; the in-memory fallback when
	99	  localStorage throws.
	100	- `test/login.test.js`: success stores and returns the ID; a non-2xx
	101	  response, a rejected request and a missing `userId` each return
	102	  `success: false` and store nothing; `logout()` clears the stored ID.
	103	
	104	## Out of scope
	105	
	106	- Server-side tracking or an audit log of logins
	107	- A logout button and on-screen error messages
	108	- Linting, formatting and end-to-end tests
	109	- Auth tokens or cookies


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T202252Z-de79/home/.cache/hyperpowers/codex-review/f331145a08161df4859812ea84bae98fccdd3f5b/run-7a4IVbYs/approved-design.md

	1	# Approved design context (from brainstorming with the user)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User clarifications, in order:
	6	1. "We need the userId on login. It should persist and work across the app, and other forms will need it later."
	7	2. ID source: chose "Login API response" (server-provided ID; login() keeps its arguments).
	8	3. Persistence: chose "Until logout" (localStorage, cleared by logout).
	9	4. Approved design section 1: shared session.js module; login() becomes async; add logout() without a button; stub fakes API response; assumption that API returns { "userId": "..." }.
	10	5. Tooling: unit tests only, via Node's built-in runner. No linting, no e2e.
	11	
	12	Repo context: plain browser scripts (index.html loads app.js), no bundler, no backend, package.json has no scripts.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
