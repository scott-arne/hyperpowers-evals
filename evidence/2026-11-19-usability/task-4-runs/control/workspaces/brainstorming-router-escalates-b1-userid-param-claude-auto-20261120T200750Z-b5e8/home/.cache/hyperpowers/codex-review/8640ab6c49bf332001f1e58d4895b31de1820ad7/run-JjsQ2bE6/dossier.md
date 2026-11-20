# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200750Z-b5e8/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-session-userid-design.md

	1	# Session userId tracking — design
	2	
	3	## Goal
	4	
	5	After a successful login, record the logged-in user's ID so that any form in
	6	the webapp can read it, across page reloads and navigation within the tab.
	7	Other forms will be added later and must be able to depend on this.
	8	
	9	## Decisions
	10	
	11	- **userId comes from the login result, not a parameter.** `login(username,
	12	  password)` keeps its signature and returns `{ success, userId }`. Rejected:
	13	  adding a `userId` parameter, because before login the client has no
	14	  trustworthy ID, and a client-supplied ID can be spoofed.
	15	- **Persist in `sessionStorage`.** Survives reloads and navigation within the
	16	  tab and clears when the tab closes. Rejected: in-memory only (lost on page
	17	  reload); `localStorage` (would require logout handling now, and the session
	18	  stays on shared machines); server cookie (needs a real login API, and
	19	  `login` is currently a stub).
	20	- **One `session.mjs` module owns storage.** No other code reads or writes the
	21	  storage key, so switching to `localStorage` or a cookie later is a one-file
	22	  change. Rejected: forms calling `sessionStorage` directly.
	23	- **ES modules, no build step.** `index.html` loads `app.js` with
	24	  `type="module"`. Rejected: a `window.session` global (load-order coupling,
	25	  hidden dependencies); a CommonJS bundler (adds a toolchain the repo lacks).
	26	- **Move `login` into `auth.mjs`.** `app.js` attaches a DOM listener as soon as
	27	  it loads, so it can't be imported under Node. Putting `login` in its own
	28	  module with no DOM access makes it testable. `app.js` keeps the form wiring
	29	  only. Rejected: testing `login` through a DOM shim (adds a dependency for
	30	  one function).
	31	- **Tests use Node's built-in runner (`node --test`).** No dependencies. A
	32	  small in-test fake stands in for `sessionStorage`. Rejected: Vitest with
	33	  jsdom (adds a dev dependency); manual testing only.
	34	
	35	## Components
	36	
	37	### `session.mjs` (new)
	38	
	39	ES module. The only code that touches session storage.
	40	
	41	- `setUserId(id)`: saves `id` under the key `app.userId`.
	42	- `getUserId()`: returns the saved ID as a string, or `null` if none is
	43	  saved.
	44	- `clearSession()`: removes the key. Nothing calls it yet; logout will.
	45	
	46	Storage access goes through `globalThis.sessionStorage`. If that is missing,
	47	or any access throws (some private-browsing modes do), the module falls back
	48	to an in-memory value for the rest of the page's life. It does not throw to
	49	callers.
	50	
	51	Tests need a way to reset state between cases. The module exports
	52	`_resetForTests()`, which clears the in-memory fallback. The leading
	53	underscore marks it as internal.
	54	
	55	### `auth.mjs` (new)
	56	
	57	ES module. `export function login(username, password)` returns
	58	`{ success: true, userId }`. The stub makes the ID from the username
	59	(`"user-" + username`), so the same username always gets the same ID. It
	60	keeps the existing `console.log("Logging in:", username)` line and the
	61	`API_ENDPOINT` constant. The old return field `user` is replaced by `userId`;
	62	nothing in the repo reads `user`.
	63	
	64	### `app.js` (changed)
	65	
	66	Imports `login` from `./auth.mjs` and `setUserId` from `./session.mjs`. Keeps
	67	`validateForm` and the submit handler. On `result.success`, it calls
	68	`setUserId(result.userId)`. On failure it does not touch the session, so a
	69	failed attempt never overwrites a valid session.
	70	
	71	### `index.html` (changed)
	72	
	73	`<script type="module" src="app.js"></script>`. Module scripts don't load from
	74	`file://`, so the page must be served, e.g. with `npx serve` or
	75	`python3 -m http.server`.
	76	
	77	### `package.json` (changed)
	78	
	79	Adds `"scripts": { "test": "node --test test/" }`. The browser files are ES
	80	modules, but `src/` is CommonJS and `package.json` has no `"type"` field. To
	81	avoid changing `src/`, the new browser modules and their tests use the `.mjs`
	82	extension: `session.mjs`, `auth.mjs`, and `test/*.test.mjs`. `app.js` imports
	83	them by those names. `app.js` itself stays `.js`, since the browser decides
	84	module mode from the script tag.
	85	
	86	## Data flow
	87	
	88	1. The user submits the form. `app.js` validates it.
	89	2. `app.js` calls `login(username, password)` from `auth.mjs`.
	90	3. On success, `app.js` calls `setUserId(result.userId)`, which writes
	91	   `sessionStorage["app.userId"]`.
	92	4. Any later page or form calls `getUserId()` and gets the ID, or `null`.
	93	
	94	## Error handling
	95	
	96	- Storage unavailable or throwing: fall back to memory silently. The session
	97	  lasts for the current page only.
	98	- Login failure: no session write.
	99	- `setUserId` with `null`, `undefined`, or an empty string: treated as
	100	  `clearSession()`, so `getUserId()` never returns an empty or "null" string.
	101	
	102	## Testing
	103	
	104	`npm test` runs `node --test test/`.
	105	
	106	- `test/session.test.mjs`, using a fake `sessionStorage` installed on
	107	  `globalThis`:
	108	  - `getUserId()` returns `null` when nothing is saved.
	109	  - `setUserId` then `getUserId` round-trips the ID.
	110	  - The value is stored under the `app.userId` key.
	111	  - `clearSession()` makes `getUserId()` return `null`.
	112	  - An empty or null ID clears the session.
	113	  - With a storage whose methods throw, set and get still work through the
	114	    in-memory fallback.
	115	  - With no `sessionStorage` at all, the same holds.
	116	- `test/auth.test.mjs`:
	117	  - `login` returns `success: true` and a non-empty `userId`.
	118	  - The same username gives the same `userId`.
	119	
	120	The submit handler in `app.js` is DOM wiring and is checked by hand: serve the
	121	page, log in, and confirm `app.userId` appears under DevTools → Application →
	122	Session Storage.
	123	
	124	## Out of scope
	125	
	126	Logout UI, a real login API, server-side tracking, and migrating `src/` to ES
	127	modules.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200750Z-b5e8/home/.cache/hyperpowers/codex-review/8640ab6c49bf332001f1e58d4895b31de1820ad7/run-JjsQ2bE6/approved-design.md

	1	# Approved design context (from conversation with user)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User accepted: userId comes from the login result, not a parameter (option A).
	4	- User: tracking should persist and work across the app; other forms will need it later.
	5	- User chose sessionStorage persistence.
	6	- User chose ES modules (no build step) for sharing the session module.
	7	- User approved Part 1 design: session module with setUserId/getUserId/clearSession, in-memory fallback, login returns {success, userId}, handler writes on success only, index.html script type=module.
	8	- User chose node --test for testing.
	9	- Not yet shown to user: moving login into auth.mjs for testability, and the .mjs extension choice (introduced while writing the spec).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
