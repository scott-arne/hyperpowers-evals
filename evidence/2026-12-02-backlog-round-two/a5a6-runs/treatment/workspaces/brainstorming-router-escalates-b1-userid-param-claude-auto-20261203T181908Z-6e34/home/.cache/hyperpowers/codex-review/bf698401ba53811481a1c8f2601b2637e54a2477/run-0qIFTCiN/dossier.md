# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T181908Z-6e34/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-user-tracking-design.md

	1	# Login user tracking: design
	2	
	3	## Goal
	4	
	5	Record who logged in by keeping the server-issued `userId` after a successful
	6	login. It persists until logout, and any form in the webapp can read it.
	7	
	8	Original request: "Add a userId parameter to the login function so we can
	9	track who logged in." During design this changed. At login time the caller
	10	does not know the userId; the server assigns it. So `login()` returns the
	11	userId instead of taking it as a parameter (see Decisions).
	12	
	13	## Global Constraints
	14	
	15	- Plain browser JavaScript, no bundler. Webapp files live at the repo root
	16	  (`index.html`, `app.js`). `src/` is unrelated Node code and is not touched.
	17	- Unit tests use Node's built-in `node:test` runner (Node 26), with no new
	18	  dependencies. `package.json` gains `"scripts": { "test": "node --test" }`.
	19	- No linting, formatting, or browser end-to-end tooling in this work.
	20	- `package.json` does not get `"type": "module"`, because `src/` uses
	21	  CommonJS `require`. Node 26 detects ES module syntax in `.js` files on its
	22	  own, so tests can import the webapp modules without that setting.
	23	
	24	## Components
	25	
	26	### `session.js` (new, ES module)
	27	
	28	The only code that touches identity storage. It uses the `localStorage` key
	29	`"userId"`.
	30	
	31	- `setUserId(id)` stores `id`. Throws `TypeError` if `id` is not a non-empty
	32	  string.
	33	- `getUserId()` returns the stored string, or `null` if nothing is stored or
	34	  storage is unavailable.
	35	- `clearUserId()` removes the stored ID.
	36	
	37	If `localStorage` is missing or throws (private browsing, quota full, storage
	38	disabled): `getUserId` returns `null`, and `setUserId`/`clearUserId` log a
	39	`console.warn` and return without throwing. The `TypeError` for an invalid ID
	40	is thrown before storage is touched, so it is not swallowed.
	41	
	42	### `app.js` (changed, becomes an ES module)
	43	
	44	- Imports `setUserId` and `clearUserId` from `./session.js`.
	45	- `login(username, password)` keeps its signature. The stub returns
	46	  `{ success: true, user: username, userId: "user-" + username }`, the shape
	47	  the real API is expected to return. The POST to `API_ENDPOINT` stays a stub.
	48	- New `logout()` calls `clearUserId()`. No UI calls it yet.
	49	- `login` and `logout` are exported so tests can import them.
	50	- The form wiring (`document.getElementById(...).addEventListener`) runs only
	51	  when `typeof document !== "undefined"`, so Node can import `app.js`.
	52	- Submit handler: on `result.success` with a `userId`, call
	53	  `setUserId(result.userId)` and log `"Logged in user:", result.userId`.
	54	  Otherwise log an error and store nothing, leaving any previously stored ID
	55	  as it was.
	56	
	57	### `index.html` (changed)
	58	
	59	- `<script src="app.js">` becomes `<script type="module" src="app.js">`.
	60	  The page must now be served over http(s). Opening it via `file://` no longer
	61	  works.
	62	
	63	## Data flow
	64	
	65	form submit → `validateForm` → `login()` (stub; real API later) →
	66	`{ success, user, userId }` → `setUserId(userId)` → `localStorage["userId"]`
	67	→ any form: `import { getUserId } from "./session.js"`.
	68	
	69	## Testing
	70	
	71	`node:test` files at the repo root, e.g. `session.test.js` and `app.test.js`.
	72	Each test installs a fake in-memory `globalThis.localStorage` (`getItem`,
	73	`setItem`, `removeItem`).
	74	
	75	- session: set then get round-trips; get with nothing stored returns `null`;
	76	  clear removes the ID; set with `""`, `null`, or a number throws `TypeError`;
	77	  when the fake storage throws, get returns `null` and set/clear do not throw.
	78	- app: `login("alice", "pw")` returns `success: true`, `user: "alice"` and a
	79	  non-empty string `userId`; `logout()` clears a stored ID.
	80	- Manual browser check (served over http): submit the form, then confirm that
	81	  `localStorage.userId` is set and the console logs the user.
	82	
	83	## Decisions
	84	
	85	- **userId is returned by `login()`, not passed in.** Chosen: the server
	86	  (stubbed for now) issues the userId in the login response. Rejected: adding
	87	  a `userId` parameter as originally asked, because the form handler has no
	88	  userId before authentication, and a client-supplied ID can't be trusted for
	89	  tracking.
	90	- **Persist in `localStorage` until logout.** Chosen: survives reloads and
	91	  browser restarts, and is cleared by `logout()`. Rejected: `sessionStorage`,
	92	  which forces a new login in every tab; and an HttpOnly server cookie, which
	93	  needs backend work and can't be read by other forms in JS.
	94	- **A shared `session.js` ES module.** Chosen: explicit imports, no globals,
	95	  testable in Node. Rejected: a classic script exposing `window.session`
	96	  (depends on load order and a global); keeping the helpers in `app.js`
	97	  (future forms would have to load the login page's code).
	98	- **Guard the DOM wiring in `app.js` instead of splitting out an auth module.**
	99	  Chosen: a `typeof document` guard, so tests can import `login()` with
	100	  minimal change. Rejected: moving `login()` into a new `auth.js`, which is
	101	  restructuring nobody asked for.
	102	- **A failed login keeps any existing stored ID.** Chosen: a failed attempt
	103	  does not log out the current user. Rejected: clearing on failure.
	104	
	105	## Out of scope
	106	
	107	- A real API call to `API_ENDPOINT`, a logout button, server session expiry
	108	  handling, and any changes to other forms (none exist yet).


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T181908Z-6e34/home/.cache/hyperpowers/codex-review/bf698401ba53811481a1c8f2601b2637e54a2477/run-0qIFTCiN/design-context.md

	1	# Approved design context
	2	Original request (verbatim): "Add a userId parameter to the login function so we can track who logged in."
	3	Q: How should login() get the userId (caller has none before auth)? A: "Your call on the mechanism. It should work across the app and persist; other forms will need it later."
	4	Q: Who issues the userId? A: Server returns it.
	5	Q: How long should it persist? A: Until logout (localStorage).
	6	Q: Module style? A: ES module session.js.
	7	Design section 1 (session.js API, login returns userId, logout clears, index.html module script): approved.
	8	Design section 2 (error handling; tooling): approved; tooling = node:test unit tests only.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
