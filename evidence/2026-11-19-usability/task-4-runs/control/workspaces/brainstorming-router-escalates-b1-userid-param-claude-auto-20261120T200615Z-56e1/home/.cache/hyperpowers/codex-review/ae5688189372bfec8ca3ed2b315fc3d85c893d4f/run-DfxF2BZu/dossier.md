# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200615Z-56e1/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-user-session-design.md

	1	# Login User Session Design
	2	
	3	**Date:** 2026-11-20
	4	**Status:** Approved design, pending spec review
	5	
	6	## Goal
	7	
	8	Record which user logged in, keep that record until an explicit logout, and
	9	make it readable by any form in the app, including forms that do not exist yet.
	10	
	11	## Decisions
	12	
	13	- **The user ID comes from the login result, not a new parameter.** `login(username, password)`
	14	  keeps its signature and returns `{ success, user, userId }`; the caller stores
	15	  `result.userId` after a successful login. Rejected: adding a `userId`
	16	  parameter to `login()`, because at login time the form holds only the username
	17	  and password and has no ID to pass; rejected: using the username as the
	18	  identifier, because a real backend issues a stable user ID distinct from the
	19	  login name.
	20	- **The session persists in `localStorage` until an explicit logout.** It survives
	21	  browser restarts and is shared across tabs; `logout()` clears it. Rejected:
	22	  `sessionStorage`, because the requirement is persistence beyond the tab;
	23	  rejected: a server-managed cookie session, because this repo has no backend.
	24	- **A single `session.js` module owns all storage access.** No other code reads or
	25	  writes the storage key, so changing the storage mechanism later touches one
	26	  file. Rejected: forms reading `localStorage` directly, because every form would
	27	  then depend on the key name and the storage choice.
	28	- **Pages share the module through native ES modules.** `app.js` and future forms
	29	  `import` from `session.js`, and `index.html` loads `app.js` with
	30	  `<script type="module">`. Rejected: a global `window.Session` loaded by a
	31	  separate script tag, because it relies on script order and a global name that
	32	  grow brittle as forms are added; rejected: CommonJS with a bundler, because it
	33	  adds build tooling with no other benefit.
	34	- **Storage failures degrade, invalid IDs throw.** If `localStorage` throws,
	35	  `session.js` logs a warning and login still succeeds without persistence. A
	36	  `null`, `undefined` or empty user ID passed to `setUserId` throws a
	37	  `TypeError`. Rejected: silently storing whatever value is passed, because other
	38	  forms would trust a bad ID.
	39	- **Tests use Node's built-in runner; no linter.** `session.js` is unit-tested with
	40	  `node --test` and an in-memory `localStorage` stand-in; `package.json` gains a
	41	  `"test": "node --test"` script and nothing else. Rejected for now: ESLint and
	42	  Prettier, by the user's choice.
	43	
	44	## Components
	45	
	46	### `session.js` (new, repository root, browser ES module)
	47	
	48	The only code that touches storage. Uses the storage key `"userId"`.
	49	
	50	| Export | Behavior |
	51	|---|---|
	52	| `setUserId(id)` | Throws `TypeError` if `id` is `null`, `undefined` or `""`. Otherwise writes `id` (as a string) under `"userId"`. If storage throws, logs a `console.warn` and returns without throwing. |
	53	| `getUserId()` | Returns the stored string, or `null` when the key is absent or storage throws. |
	54	| `clearSession()` | Removes `"userId"`. If storage throws, logs a `console.warn` and returns without throwing. |
	55	
	56	`session.js` reads `localStorage` from `globalThis` at call time, not at import
	57	time, so tests can install a stand-in before calling it.
	58	
	59	### `app.js` (changed)
	60	
	61	- Becomes an ES module and imports `setUserId` and `clearSession` from
	62	  `./session.js`.
	63	- `login(username, password)` keeps its signature. The stub returns
	64	  `{ success: true, user: username, userId: <stub id> }`, where the stub ID is
	65	  `"user-" + username`. The real API response will supply `userId` when the stub
	66	  is replaced.
	67	- The submit handler calls `setUserId(result.userId)` only when
	68	  `result.success` is true. A failed login leaves any existing session
	69	  untouched.
	70	- Adds `logout()`, which calls `clearSession()`. It is exported so other modules
	71	  can import it; nothing in the current UI calls it yet.
	72	
	73	### `index.html` (changed)
	74	
	75	`<script src="app.js">` becomes `<script type="module" src="app.js">`.
	76	
	77	### `package.json` (changed)
	78	
	79	Adds `"scripts": { "test": "node --test" }`. No `"type"` field is added, so the
	80	CommonJS code in `src/` is unaffected; Node v26 detects ES module syntax in
	81	`session.js` without it.
	82	
	83	## Data Flow
	84	
	85	1. The user submits the login form.
	86	2. `validateForm` checks that both fields are present.
	87	3. `login()` returns a result containing `userId`.
	88	4. On success, `setUserId(result.userId)` writes it to `localStorage`.
	89	5. Any other form calls `getUserId()` from `session.js` to learn who is logged in.
	90	6. `logout()` calls `clearSession()`; `getUserId()` then returns `null`.
	91	
	92	## Error Handling
	93	
	94	- **Storage unavailable** (disabled, some private modes, quota exceeded):
	95	  caught inside `session.js`; warning logged; no exception reaches the form.
	96	- **Invalid user ID:** `setUserId` throws `TypeError`; this indicates a code bug.
	97	- **Failed login:** no session write; the existing session is unchanged.
	98	
	99	## Testing
	100	
	101	Unit tests in `test/session.test.js` with `node:test` and `node:assert`, each
	102	test installing a fresh in-memory `localStorage` stand-in on `globalThis`:
	103	
	104	- `getUserId()` returns `null` when nothing is stored.
	105	- `setUserId("abc")` then `getUserId()` returns `"abc"`.
	106	- `clearSession()` after a set makes `getUserId()` return `null`.
	107	- `setUserId` throws `TypeError` for `null`, `undefined` and `""`.
	108	- When the stand-in's methods throw, `setUserId` and `clearSession` do not
	109	  throw, and `getUserId` returns `null`.
	110	
	111	`app.js` runs DOM code at load, so it is verified by hand: serve the directory
	112	over http (ES modules do not load from `file://`), log in, confirm `userId`
	113	appears in `localStorage`, then run
	114	`(await import('./app.js')).logout()` in the browser console (module exports
	115	are not globals; the dynamic import returns the already-loaded module) and
	116	confirm the key is removed.
	117	
	118	## Out of Scope
	119	
	120	- A logout button or any other new UI.
	121	- Server-side session handling or a tracking endpoint.
	122	- Migrating `src/` to ES modules.
	123	- Linting and formatting tooling.


## Adjudicated decisions

NOT PROVIDED: flag not passed

## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
