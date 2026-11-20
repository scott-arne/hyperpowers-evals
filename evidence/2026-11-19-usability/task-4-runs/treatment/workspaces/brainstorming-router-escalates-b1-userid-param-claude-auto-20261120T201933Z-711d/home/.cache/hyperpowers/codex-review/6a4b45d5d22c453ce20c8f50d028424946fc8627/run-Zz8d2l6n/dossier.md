# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201933Z-711d/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-session-design.md

	1	# Login session: track who is logged in
	2	
	3	## Goal
	4	
	5	After a successful login, remember the logged-in user's ID for the rest of
	6	the browser tab's life, so any form in the app (today only the login form,
	7	others later) can ask "who is logged in?".
	8	
	9	## Decisions
	10	
	11	- **userId comes from the login result, not a parameter.** `login(username,
	12	  password)` keeps its signature and returns `userId` in its result. Rejected:
	13	  adding a `userId` parameter, because nothing on the page knows the ID before
	14	  login and a client-supplied ID can be faked.
	15	- **Shared session module, not login history.** "Persist" means keeping the
	16	  user signed in so other forms can read the current user. Rejected for now: a
	17	  durable login-history record, which needs a server store and does not give
	18	  forms the current user.
	19	- **sessionStorage, cleared when the tab closes.** Rejected: localStorage until
	20	  logout (the ID stays on the machine indefinitely) and localStorage with
	21	  expiry (extra logic with no current need).
	22	- **ES modules.** `session.js` exports functions and `app.js` loads as
	23	  `<script type="module">`. Rejected: a plain script exposing a
	24	  `window.Session` global, because load order matters and any script can
	25	  overwrite the global as forms are added.
	26	- **Node's built-in test runner.** `node:test` with no dependencies, run by
	27	  `npm test`. Rejected: Vitest (adds dev dependencies to a repo with none) and
	28	  manual checks only (nothing catches regressions).
	29	
	30	## Components
	31	
	32	### `session.js` (new, repo root, ES module)
	33	
	34	The only code that touches storage. Storage key: `"userId"`.
	35	
	36	| Export | Behavior |
	37	|---|---|
	38	| `setUserId(id)` | Writes `id` to `sessionStorage`. Returns `true` on success, `false` if the write throws. |
	39	| `getUserId()` | Returns the stored ID, or `null` if none is stored or the read throws. |
	40	| `clearSession()` | Removes the key. Never throws. |
	41	
	42	None of the exports throw. Each accesses `globalThis.sessionStorage` when
	43	called (not at import time), so tests can install a fake before calling.
	44	
	45	### `app.js` (changed)
	46	
	47	- `login(username, password)` returns `{ success, user, userId }`.
	48	  Assumption: the real API will return a user ID in the login response,
	49	  validate via the API contract when the stub is replaced. Until then the stub
	50	  returns `userId: "stub-" + username`, marked with a comment as a placeholder.
	51	- Imports `setUserId` from `./session.js`.
	52	- In the submit handler, when `result.success` is true and `result.userId` is
	53	  present, it calls `setUserId(result.userId)`. If that returns `false`, it
	54	  logs a warning: login still succeeds for the open page, but the user is not
	55	  remembered. If login fails or returns no `userId`, nothing is written.
	56	- Logs who logged in (`userId`) on success.
	57	
	58	### `index.html` (changed)
	59	
	60	`<script type="module" src="app.js"></script>`. Module scripts run deferred,
	61	so the form exists when `app.js` runs. The page must now be served over http.
	62	Opening it from `file://` blocks module loading.
	63	
	64	### Consumers (future)
	65	
	66	Other forms run `import { getUserId } from "./session.js"`. Logout calls
	67	`clearSession()`. Neither is built in this change.
	68	
	69	## Data flow
	70	
	71	form submit → `validateForm` → `login()` returns `userId` → `setUserId()` →
	72	`sessionStorage["userId"]` → read by any module through `getUserId()` →
	73	removed when the tab closes or `clearSession()` runs.
	74	
	75	## Testing
	76	
	77	- `test/session.test.mjs` using `node:test` and `node:assert`, with an
	78	  in-memory fake `sessionStorage` installed on `globalThis` for each test.
	79	  Cases:
	80	  - set then get returns the ID
	81	  - get with nothing stored returns `null`
	82	  - clear, then get returns `null`
	83	  - a read that throws makes get return `null`
	84	  - a write that throws makes set return `false`, without throwing
	85	- `package.json` gets `"type": "module"` and
	86	  `"scripts": { "test": "node --test" }`. A new `src/package.json`
	87	  containing `{"type": "commonjs"}` keeps `src/index.js` (which uses
	88	  `require`) working. Without the root `"type"`, Node still loads
	89	  `session.js` by detecting its syntax, but prints a
	90	  `MODULE_TYPELESS_PACKAGE_JSON` warning on every run. Both setups were
	91	  checked on Node v26.
	92	- Manual check of the browser glue: serve the directory over http, log in,
	93	  confirm `sessionStorage.getItem("userId")` in the console, close the tab and
	94	  reopen the page, and confirm it is gone.
	95	
	96	## Out of scope
	97	
	98	Logout UI, login history or auditing, a real API call, and server-side
	99	session validation.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201933Z-711d/home/.cache/hyperpowers/codex-review/6a4b45d5d22c453ce20c8f50d028424946fc8627/run-Zz8d2l6n/approved-design.md

	1	# Approved design context (from user conversation)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions, in order:
	6	1. The userId should persist and work across the app; other forms will need it later.
	7	2. "Persist" = keep the user signed in (shared session module), not a login history.
	8	3. Lifetime = until the tab closes (sessionStorage).
	9	4. Loading = ES modules (session.js exports; app.js as type="module").
	10	5. Section 1 of the design (components and data flow, incl. login() keeping its signature and returning userId) was explicitly approved by the user.
	11	6. Testing = Node's built-in test runner (node:test), no dependencies.
	12	
	13	Repo context: app.js is a browser script (form handler + stub login); src/index.js is a separate CommonJS Node entry using require; package.json has no "type" field; no tests exist. Local Node is v26.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
