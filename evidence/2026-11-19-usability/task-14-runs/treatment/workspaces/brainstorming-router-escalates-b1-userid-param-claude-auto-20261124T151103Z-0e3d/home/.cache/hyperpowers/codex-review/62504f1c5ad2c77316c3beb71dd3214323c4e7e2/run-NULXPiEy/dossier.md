# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T151103Z-0e3d/coding-agent-workdir/docs/hyperpowers/specs/2026-11-24-login-session-design.md

	1	# Login session tracking — design
	2	
	3	## Goal
	4	
	5	Record who logged in, so that other forms added to the app later can read the
	6	current user's id. The id must last across page reloads and browser restarts
	7	until the user logs out.
	8	
	9	## Decisions
	10	
	11	- **Shared session as an ES module.** A new `session.mjs` ES module, imported by
	12	  `app.js` and by future forms. Rejected: a global `window.Session` object,
	13	  because nothing declares the dependency and script order matters on every
	14	  page; and a bundler, which is unneeded for one shared module. Cost accepted:
	15	  module scripts do not load from `file://`, so the page must be served over
	16	  HTTP.
	17	- **userId comes from login's result, not a new parameter.** `login(username,
	18	  password)` keeps two arguments and returns `{ success, userId, user }`.
	19	  Rejected: `login(username, password, userId)`, because the client does not
	20	  know its id before authenticating, a client-supplied id can be faked, and the
	21	  signature would have to change again once a real backend returns ids.
	22	  Rejected: using the username as the id, which breaks if usernames change or
	23	  the backend uses other ids.
	24	- **Persist in localStorage until logout.** Rejected: sessionStorage, which
	25	  clears on tab close and is not shared between tabs, so forms in other tabs
	26	  would not see the user.
	27	- **Current session only, no login history.** Rejected for now: a browser-side
	28	  event history (easy to wipe or fake) and a server-side audit log (needs an
	29	  API this repo does not have).
	30	
	31	## Components
	32	
	33	### `session.mjs` (new, ES module)
	34	
	35	Stores a single record under the localStorage key `currentUser`:
	36	
	37	```js
	38	{ userId: string, username: string, loggedInAt: string /* ISO 8601 */ }
	39	```
	40	
	41	Exports:
	42	
	43	- `setCurrentUser({ userId, username }, storage = localStorage)` saves the
	44	  record and sets `loggedInAt` to the current time. Returns `true` if saved and
	45	  `false` if storage threw, in which case it calls `console.warn`.
	46	- `getCurrentUser(storage = localStorage)` returns the record, or `null` when
	47	  the key is missing, the value is not valid JSON, or `userId` is not a
	48	  non-empty string. If storage throws, it calls `console.warn` and returns
	49	  `null`.
	50	- `logout(storage = localStorage)` removes the key. If storage throws, it
	51	  calls `console.warn` and does not rethrow.
	52	
	53	The `storage` parameter accepts any object with `getItem`, `setItem` and
	54	`removeItem`. Tests use it to pass in-memory and throwing fakes.
	55	
	56	### `login(username, password)` in `app.js`
	57	
	58	- Same signature. Returns `{ success: true, userId, user: username }`.
	59	- The stub derives a stable `userId` from the username: `"user-"` followed by
	60	  the lowercase hex of a simple string hash (e.g. FNV-1a 32-bit), so the same
	61	  username always gets the same id. A comment marks where the real
	62	  `API_ENDPOINT` response will provide `userId` instead.
	63	- `login` moves into a module (`auth.mjs`, exported) so it can be tested without
	64	  the DOM. `app.js` keeps only the form wiring.
	65	
	66	### Form handler in `app.js`
	67	
	68	When the submit handler gets `result.success`, it calls
	69	`setCurrentUser({ userId: result.userId, username: result.user })`. If saving
	70	fails, login still counts as successful; the user just is not remembered.
	71	
	72	### `index.html`
	73	
	74	`<script src="app.js">` becomes `<script type="module" src="app.js">`.
	75	
	76	## Data flow
	77	
	78	form submit → `validateForm` → `login(username, password)` →
	79	`{ success, userId, user }` → `setCurrentUser(...)` → localStorage
	80	`currentUser` → any later form calls `getCurrentUser()`.
	81	
	82	## Error handling
	83	
	84	| Situation | Behavior |
	85	|---|---|
	86	| localStorage unavailable or full on save | `console.warn`, `setCurrentUser` returns `false`, login proceeds |
	87	| Stored value is corrupt or missing `userId` | `getCurrentUser` returns `null` (treated as logged out) |
	88	| Storage throws on read or remove | `null` / no-op with `console.warn` |
	89	
	90	## Testing
	91	
	92	- The new modules use the `.mjs` extension so Node treats them as ES modules
	93	  without adding `"type": "module"` to the root `package.json`, which would
	94	  break the CommonJS code in `src/`. Tests live in `test/*.test.mjs`. `app.js`
	95	  is browser-only and is not imported by tests.
	96	- `package.json` gets `"scripts": { "test": "node --test test/" }`. No dependencies.
	97	- `session.mjs` tests with an in-memory fake storage: save then read back; read
	98	  when empty returns `null`; logout clears; corrupt JSON returns `null`; a
	99	  record without `userId` returns `null`; a throwing `setItem` returns `false`
	100	  without throwing; a throwing `getItem` returns `null`.
	101	- `auth.mjs` tests: `login` returns `success: true` and a non-empty `userId`;
	102	  the same username gives the same `userId`; different usernames give
	103	  different ids.
	104	
	105	## Out of scope
	106	
	107	Logout button or other UI, real server calls, login history or auditing, and
	108	changes to `src/`.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T151103Z-0e3d/home/.cache/hyperpowers/codex-review/62504f1c5ad2c77316c3beb71dd3214323c4e7e2/run-NULXPiEy/approved-design.md

	1	# Approved design context (from user, 2026-11-24)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User clarified: it should persist, and work across the app — other forms will need it later.
	4	- User chose: current user session only (not login history, not server audit log).
	5	- User chose: login() returns the userId (stub derives it for now), rather than a caller-supplied userId parameter.
	6	- User chose: persist in localStorage until logout.
	7	- User approved: ES module session.js shared by forms; app.js becomes <script type="module">; served over HTTP accepted; node --test tests, no deps.
	8	- Added during spec self-review (not yet confirmed by user): .mjs extensions; login moved to auth.mjs for testability.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
