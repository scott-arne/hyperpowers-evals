# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T192617Z-17f2/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-user-session-design.md

	1	# Login user session: track who logged in
	2	
	3	## Goal
	4	
	5	After a successful login, the app knows the logged-in user's ID and keeps it
	6	for the rest of the browser tab's life, so that any current or future form can
	7	ask "who is logged in?" through one small module.
	8	
	9	Out of scope: logout UI, real API integration, server-side sessions, linting,
	10	end-to-end tests.
	11	
	12	## Global Constraints
	13	
	14	- Browser code uses native ES modules; no bundler, no build step.
	15	- The page is served over HTTP for development (e.g. `npx serve`); `file://`
	16	  is no longer supported because ES modules do not load from it.
	17	- No new dependencies. Unit tests use Node's built-in runner (`node --test`,
	18	  Node 26 in this environment).
	19	- Existing CommonJS code in `src/` stays unchanged and must keep working.
	20	- The stored userId identifies the user to the page only. It is not proof of
	21	  identity; anything security-sensitive must be checked server-side.
	22	
	23	## Components
	24	
	25	### `session.js` (new)
	26	
	27	The only code that touches browser storage. Uses `sessionStorage` under the key
	28	`"userId"`.
	29	
	30	- `setUserId(id)`: stores `String(id)`. Returns `true` on success, `false` if
	31	  storage threw (and logs a `console.warn`).
	32	- `getUserId()`: returns the stored string, or `null` if absent or if storage
	33	  threw.
	34	- `clearSession()`: removes the key; swallows storage errors. No caller yet;
	35	  exists for a future logout and for tests.
	36	
	37	Each function reads `globalThis.sessionStorage` at call time (not at import),
	38	so tests can install a fake before calling.
	39	
	40	### `auth.js` (new, extracted from `app.js`)
	41	
	42	- `login(username, password)`: signature unchanged. The stub returns
	43	  `{ success: true, user: username, userId: "user-" + username }`. A comment
	44	  marks that the real userId will come from the `API_ENDPOINT` response. The
	45	  log line includes the userId and never the password.
	46	- `validateForm(formData)`: moved unchanged.
	47	- `API_ENDPOINT` moves here with `login()`.
	48	
	49	`auth.js` does not import `session.js`; persistence is the caller's job.
	50	
	51	### `app.js` (reduced to DOM wiring)
	52	
	53	- Imports `login`, `validateForm` from `./auth.js` and `setUserId` from
	54	  `./session.js`.
	55	- On submit: validate; on valid, call `login()`; if `result.success` and
	56	  `result.userId` are both truthy, call `setUserId(result.userId)`. Otherwise
	57	  leave any existing session untouched. Existing console logging is kept.
	58	
	59	### `index.html`
	60	
	61	- `<script src="app.js">` becomes `<script type="module" src="app.js">`.
	62	
	63	### Future consumers
	64	
	65	Other forms `import { getUserId } from "./session.js"`; `null` means no user is
	66	logged in.
	67	
	68	## Data flow
	69	
	70	1. User submits the login form.
	71	2. `app.js` validates, then calls `login(username, password)`.
	72	3. `login()` returns `{ success, user, userId }`.
	73	4. On success with a userId, `app.js` calls `setUserId(userId)`.
	74	5. Any later code in the same tab calls `getUserId()`.
	75	
	76	A new successful login in the same tab overwrites the previous userId.
	77	
	78	## Error handling
	79	
	80	- Storage unavailable or throwing (private modes, disabled storage, quota):
	81	  `session.js` catches; login still succeeds, the user is just not remembered.
	82	- Failed login or missing userId: nothing is stored; the previous session, if
	83	  any, is left as is.
	84	
	85	## Testing
	86	
	87	- `package.json` gains `"scripts": { "test": "node --test" }`.
	88	- `session.test.js`: set/get/clear round-trip against a fake `sessionStorage`
	89	  on `globalThis`; `getUserId()` returns `null` when empty; `setUserId()` stores
	90	  a number as a string; a fake storage that throws makes `getUserId()` return
	91	  `null`, `setUserId()` return `false`, and `clearSession()` not throw.
	92	- `auth.test.js`: `login()` returns `success: true`, `user`, and a non-empty
	93	  `userId`; `validateForm()` keeps its current results for complete and
	94	  incomplete input.
	95	- Manual check: serve the directory, log in through the form, confirm
	96	  `sessionStorage.getItem("userId")` in devtools, reload and confirm it
	97	  persists, open a new tab and confirm it does not.
	98	- The existing `src/index.js` still runs with `node src/index.js`.
	99	
	100	## Decisions
	101	
	102	- **Return userId from `login()` rather than take it as a parameter.** The
	103	  caller has no userId before authenticating, and a caller-supplied one is
	104	  untrusted. Rejected: `login(username, password, userId)`.
	105	- **Persist in `sessionStorage`.** Survives reloads, scoped to one tab, no
	106	  stale-login or expiry handling needed. Rejected: `localStorage` (needs
	107	  logout and expiry, more scope now) and server cookie (correct long term but
	108	  needs a backend; `login()` is a stub). The `session.js` interface is the seam
	109	  for switching later.
	110	- **Native ES modules.** Explicit dependencies, no globals, no script-order
	111	  coupling. Rejected: a `window.Session` global loaded by a separate script
	112	  tag. Cost accepted: the page must be served over HTTP.
	113	- **Extract `login()`/`validateForm()` into `auth.js`.** `app.js` touches the
	114	  DOM at import time, so its functions cannot be imported in Node tests.
	115	- **`app.js` persists the userId, not `login()`.** Keeps `login()` free of
	116	  storage side effects and testable in isolation.
	117	- **Unit tests with `node --test` only.** No dependencies. Rejected for now:
	118	  ESLint/Prettier and end-to-end browser tests.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T192617Z-17f2/home/.cache/hyperpowers/codex-review/d448f9c34ee13e8df44001b8b9f7a8182b1118b7/run-j6ZYjF4K/approved-design.md

	1	# Approved design context (user decisions during brainstorming)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	Repo at time of design: `app.js` (browser script with `login(username, password)` stub, `validateForm`, and a form submit listener attached at load), `index.html` (plain `<script src="app.js">`), `src/` (unrelated CommonJS Node code), `package.json` (no scripts, no deps). No tests, no tooling.
	6	
	7	User decisions, in order:
	8	1. userId comes from the login response (returned by `login()`), not passed in as a parameter. User: "A is fine."
	9	2. It must persist and be usable across the app; other forms will need it later. User: "It should persist and work across the app — other forms will need it later." (This moved the task to the architectural path.)
	10	3. Persistence: sessionStorage behind a small session module. User: "A sounds good."
	11	4. Module loading: native ES modules; serving over a local server is acceptable. User: "A, local server is fine."
	12	5. Components/data-flow section approved: "Yes, looks right."
	13	6. Error handling / testing section approved, tooling limited to unit tests with `node --test`: "Looks right, just #1."


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
