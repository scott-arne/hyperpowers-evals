# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T204810Z-0ca2/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-user-session-tracking-design.md

	1	# User Session Tracking Design
	2	
	3	**Date:** 2026-11-20
	4	**Status:** Approved in brainstorming, awaiting spec review
	5	
	6	## Goal
	7	
	8	Record which user logged in and make that identity available, persistently,
	9	to any part of the webapp (other forms will need it later).
	10	
	11	Original request: "Add a userId parameter to the login function so we can
	12	track who logged in." The design does not add a parameter; see Decisions.
	13	
	14	## Current State
	15	
	16	- `index.html` loads `app.js` as a classic script. One page, one login form.
	17	- `app.js` defines `login(username, password)` (a stub that never calls
	18	  `API_ENDPOINT`), `validateForm`, and the form submit handler.
	19	- `src/index.js` / `src/utils.js` are unrelated CommonJS code.
	20	- No test runner, no `scripts` in `package.json`.
	21	
	22	## Decisions
	23	
	24	- **userId comes from the login API response, not a parameter.** `login()`
	25	  keeps the signature `login(username, password)`. Rejected: adding a
	26	  `userId` argument, because the caller has no userId before
	27	  authenticating; the page only knows what the user typed. Also rejected:
	28	  treating `username` as the ID, because the backend issues its own ID.
	29	- **Persist the session in localStorage.** It survives restarts and is
	30	  shared across tabs, which "persist across the app" requires. Rejected:
	31	  sessionStorage (lost on tab close, not shared across tabs); a server-set
	32	  HttpOnly cookie (most secure, but needs backend work now, and the userId
	33	  is not a secret). Revisit if the API starts returning an auth token.
	34	- **A dedicated `session.js` module owns storage access.** Every consumer
	35	  goes through `setUser` / `getUser` / `clearUser`; nothing else touches
	36	  the storage key. Moving to a different storage mechanism later then
	37	  changes one file. Rejected: reading and writing localStorage directly
	38	  from each form.
	39	- **Load the webapp as native ES modules.** `index.html` uses
	40	  `<script type="module">`, so other forms can `import` from
	41	  `session.js` without a bundler. Rejected: a `window.session` global
	42	  (depends on load order and globals). Consequence: the page must be
	43	  served over HTTP; module imports do not work from `file://`.
	44	- **Node's built-in test runner for unit tests.** `node --test`, no
	45	  dependencies. Rejected for now: ESLint/Prettier and Playwright e2e.
	46	
	47	## Components
	48	
	49	### `session.js` (new)
	50	
	51	Storage key: `app.session`. Value: JSON `{ userId, username }`.
	52	
	53	- `setUser({ userId, username })` writes the value. If storage throws
	54	  (unavailable or quota exceeded), it catches the error, calls
	55	  `console.warn`, and returns `false`. Returns `true` on success.
	56	- `getUser()` returns the parsed object, or `null` if the key is missing.
	57	  If the JSON is corrupt or lacks a `userId`, it removes the key and
	58	  returns `null`.
	59	- `clearUser()` removes the key. Swallows storage errors.
	60	- Storage is resolved through an injectable getter (default
	61	  `globalThis.localStorage`) so tests can supply an in-memory fake.
	62	
	63	### `app.js` (changed)
	64	
	65	- Becomes an ES module and imports from `./session.js`.
	66	- Exports `login` and `validateForm` for tests.
	67	- `login(username, password)`:
	68	  - Gets the response. For now this is a stub `requestLogin` that resolves
	69	    to `{ userId: "user-" + username }`; the real `fetch` POST to
	70	    `API_ENDPOINT` replaces it later without changing callers. Tests
	71	    override it through an optional third argument,
	72	    `login(username, password, { request })`; normal callers never pass
	73	    it.
	74	  - If the response has no `userId`, returns
	75	    `{ success: false, error: "No user ID in response" }` and stores
	76	    nothing.
	77	  - Otherwise calls `setUser({ userId, username })` and returns
	78	    `{ success: true, userId, username }`. A storage failure does not fail
	79	    the login.
	80	  - `login` becomes `async` because the real call will be a network
	81	    request. The submit handler awaits it.
	82	- The DOM wiring (submit listener) runs only when `document` exists, so
	83	  Node can import the module in tests.
	84	
	85	### `index.html` (changed)
	86	
	87	- `<script type="module" src="app.js"></script>`.
	88	
	89	### `package.json` (changed)
	90	
	91	- Add `"scripts": { "test": "node --test" }`. No `"type"` field: Node 26
	92	  detects ESM syntax in `.js` files, and adding `"type": "module"` would
	93	  break the CommonJS files in `src/`.
	94	
	95	## Data Flow
	96	
	97	Form submit → `validateForm` → `await login()` → API response →
	98	`setUser` → localStorage. Other forms call `getUser()` to learn who is
	99	logged in.
	100	
	101	## Testing
	102	
	103	`test/session.test.js`, using an in-memory storage fake:
	104	- set then get returns the same object
	105	- get with no key returns `null`
	106	- get with corrupt JSON returns `null` and removes the key
	107	- `setUser` returns `false` and does not throw when storage throws
	108	- `clearUser` removes the key
	109	
	110	`test/login.test.js`:
	111	- success: returns `{ success: true, userId, username }` and stores the
	112	  user
	113	- missing `userId` in the response: returns failure and stores nothing
	114	- storage failure: login still returns success
	115	
	116	## Out of Scope
	117	
	118	A logout UI, route guards for other pages, session expiry, the real
	119	`fetch` call to `API_ENDPOINT`, linting, and e2e tests.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T204810Z-0ca2/home/.cache/hyperpowers/codex-review/0f915123ecf9a8562128c55ed12a04759f367e77/run-vc2sZqAy/approved-design.md

	1	# Approved design context (from brainstorming with the user)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User answers:
	6	1. Where userId comes from: "Whatever works best; it should work across the app and persist, other forms will need it later."
	7	2. Is there a real backend returning a user ID on login: "Yes, API returns it".
	8	3. Persistence: localStorage, behind a small session module (recommended option chosen).
	9	4. Structure approved: new session.js (setUser/getUser/clearUser over localStorage), app.js loaded as an ES module, login() keeps its (username, password) signature and reads userId from the API response.
	10	5. Tooling: node --test unit tests only (no lint, no e2e).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
