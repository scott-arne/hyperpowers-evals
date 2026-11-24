# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T151103Z-f960/coding-agent-workdir/docs/hyperpowers/specs/2026-11-24-session-module-design.md

	1	# Session Module: Track and Persist the Logged-In User
	2	
	3	## Goal
	4	
	5	Record who logged in, keep that identity for the browser session, and make it
	6	available to any form in the app (today only the login form; others later).
	7	
	8	The original request was to add a `userId` parameter to `login()`. That was
	9	rejected because `login()` runs before anyone is authenticated, so a
	10	caller-supplied ID can't be trusted. The ID comes from the server's
	11	authentication response instead.
	12	
	13	## Decisions
	14	
	15	- **Identity comes from the authentication response, not a `login()` parameter.**
	16	  `login(username, password)` keeps its signature and reads `userId` from the
	17	  result of the server call. Rejected: `login(username, password, userId)`,
	18	  because on the login form nobody can supply that value except the user, so
	19	  it could be forged.
	20	- **One shared `session.js` module owns identity.** It's the only code that
	21	  knows where the current user comes from or where it's saved. Forms call
	22	  only its exported functions. Rejected: keeping `login()` in `app.js` with
	23	  storage access spread across forms, because every new form would repeat
	24	  the storage and API details.
	25	- **The server is the source of truth, with a browser cache in front of it.**
	26	  The module caches the user in browser storage so `getCurrentUser()` is
	27	  synchronous. `refreshCurrentUser()` confirms with the server, and the
	28	  server's answer wins. The server side is a stub until the real API exists.
	29	  Rejected: browser storage only (the user can edit it, so it's no real
	30	  record); server session only (an API that doesn't exist yet would block
	31	  everything).
	32	- **The cache uses `sessionStorage`.** It's cleared when the tab closes.
	33	  Rejected: `localStorage`, because the identity would linger on shared
	34	  machines while the server side is still stubbed. Only `session.js` touches
	35	  storage, so this is cheap to change.
	36	- **Code loads as ES modules.** `index.html` loads `app.js` with
	37	  `type="module"`, and forms `import` from `./session.js`. Rejected: a global
	38	  `window.Session`, which has implicit load order, is harder to test, and
	39	  would mean editing every form to migrate later. Consequence: pages must be
	40	  served over HTTP (e.g. `npx serve`), not opened from disk.
	41	- **Unit tests use Node's built-in test runner.** `node --test`, no
	42	  dependencies. Rejected for now: ESLint/Prettier and Playwright end-to-end
	43	  tests.
	44	- **The repo switches to `"type": "module"`.** `package.json` gains
	45	  `"type": "module"`, so `src/index.js` and `src/utils.js` are converted from
	46	  `require`/`module.exports` to `import`/`export` in the same change.
	47	  Rejected: renaming new files to `.mjs`, which would be inconsistent with
	48	  the browser-facing `.js` files.
	49	
	50	## Architecture
	51	
	52	| File | Role |
	53	|------|------|
	54	| `session.js` (new, repo root beside `app.js`) | Owns identity: authentication call, cache, change notification |
	55	| `app.js` | Login form code only: validation, calls `session.login()`, displays the result or error |
	56	| `index.html` | Loads `app.js` with `<script type="module">`; adds an element for status/error messages |
	57	| `test/session.test.js` (new) | Unit tests for `session.js` |
	58	| `package.json` | Adds `"type": "module"` and `"scripts": { "test": "node --test" }` |
	59	| `src/index.js`, `src/utils.js` | Converted to ES module syntax; behavior unchanged |
	60	
	61	### `session.js` interface
	62	
	63	```js
	64	export async function login(username, password)  // → { userId, username, loggedInAt }; throws Error on failure
	65	export function getCurrentUser()                  // → { userId, username, loggedInAt } | null; synchronous; never throws
	66	export async function refreshCurrentUser()        // → user | null; checks with the server, updates the cache
	67	export function logout()                          // clears the session; notifies listeners; safe when logged out
	68	export function onUserChange(callback)            // callback(user | null) on login/logout; returns unsubscribe()
	69	```
	70	
	71	To test without a browser, the module accepts an injected storage object
	72	(`configureSession({ storage, authenticate })`, used only by tests). It
	73	defaults to `globalThis.sessionStorage` and the built-in `authenticate` stub.
	74	
	75	### Stored data
	76	
	77	A single `sessionStorage` key, `currentUser`, holding JSON:
	78	`{ "userId": string, "username": string, "loggedInAt": ISO-8601 string }`.
	79	The password is never stored or logged.
	80	
	81	## Data Flow
	82	
	83	**Login**
	84	1. `app.js` runs `validateForm`. If that passes, it calls
	85	   `session.login(username, password)`.
	86	2. `login()` calls the internal `authenticate(username, password)`. The stub
	87	   resolves `{ userId: "stub-" + username }` after a short delay. Later it
	88	   will POST to `API_ENDPOINT` (which moves from `app.js` into `session.js`).
	89	3. On success, `login()` writes `currentUser`, notifies `onUserChange`
	90	   listeners, and returns the user.
	91	4. `app.js` shows "Logged in as <username>" in the status element.
	92	
	93	**Page load (any form):** `getCurrentUser()` returns the cached user or
	94	`null`. Optionally, `refreshCurrentUser()` confirms with the server. While the
	95	server is stubbed, it returns the cached value unchanged.
	96	
	97	**Logout:** `logout()` removes `currentUser` and notifies listeners with
	98	`null`.
	99	
	100	## Error Handling
	101	
	102	- **Authentication failure or network error:** `login()` throws an `Error`
	103	  with a readable message and leaves any existing session unchanged.
	104	  `app.js` catches it and shows the message in the status element.
	105	- **Missing, corrupt, or incomplete cache** (bad JSON, missing `userId` or
	106	  `username`, storage unavailable): `getCurrentUser()` returns `null`, removes
	107	  the bad key if it can, and never throws.
	108	- **`logout()` when nobody is logged in:** does nothing and doesn't throw.
	109	  Listeners are not notified.
	110	- **The server reports no session** (once the real API exists):
	111	  `refreshCurrentUser()` clears the cache, notifies listeners with `null`,
	112	  and returns `null`.
	113	- **The existing `console.log("Logging in:", username)` is removed.**
	114	
	115	## Testing
	116	
	117	`npm test` runs `node --test`. `test/session.test.js` uses an in-memory
	118	storage stand-in and a controllable `authenticate`, and covers:
	119	
	120	- `login()` stores `{ userId, username, loggedInAt }` and returns it
	121	- `login()` failure throws a readable error and leaves an existing session intact
	122	- the password never appears in storage
	123	- `getCurrentUser()` returns `null` and clears the key for missing, corrupt, and incomplete data
	124	- `logout()` clears the session and notifies listeners; it's a no-op when logged out
	125	- `onUserChange` fires on login and logout; `unsubscribe()` stops notifications
	126	
	127	Manual check: serve the repo with `npx serve`, log in through the form,
	128	confirm the status message and the `currentUser` entry in sessionStorage,
	129	then reload and confirm `getCurrentUser()` still returns the user.
	130	
	131	`node src/index.js` must still print `Hello, world!` after the ES module
	132	conversion.
	133	
	134	## Out of Scope
	135	
	136	- The real server API and server-side audit logging (`authenticate()`
	137	  stays a stub)
	138	- Logout UI and any form other than the login form
	139	- Linting, formatting, and browser end-to-end tooling


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T151103Z-f960/home/.cache/hyperpowers/codex-review/b3ae214a309c6726405b0f3899787d3854b7a0bd/run-3DH1PaXY/approved-design.md

	1	# Approved design context (from brainstorming with the user)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions, in order:
	6	1. Asked what "track who logged in" means (a caller-supplied userId is untrusted because login runs pre-auth): "It should persist who logged in, and it should work across the app — other forms will need it later."
	7	2. Persistence: both — server is source of truth, browser cache, behind one module (server stubbed for now).
	8	3. Cache lifetime: sessionStorage.
	9	4. Module loading: ES modules (pages served over HTTP).
	10	5. Section 1 (structure/interface: session.js with login, getCurrentUser, refreshCurrentUser, logout, onUserChange; login keeps (username, password); app.js becomes form glue): approved "looks good".
	11	6. Section 2 (data flow and error handling): approved "looks good".
	12	7. Tooling: unit tests via node --test only (no ESLint/Prettier, no Playwright).
	13	
	14	Repo at time of design: app.js (browser script, stub login(username,password)), index.html (plain <script src="app.js">), src/index.js + src/utils.js (CommonJS, Node), package.json (no type, no scripts). Node v26.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
