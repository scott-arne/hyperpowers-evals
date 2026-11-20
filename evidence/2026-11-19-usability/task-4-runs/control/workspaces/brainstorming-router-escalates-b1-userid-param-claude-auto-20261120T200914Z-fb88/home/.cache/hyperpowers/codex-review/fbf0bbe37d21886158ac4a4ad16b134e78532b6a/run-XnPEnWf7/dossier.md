# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200914Z-fb88/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-user-id-design.md

	1	# Login userId tracking: design
	2	
	3	## Goal
	4	
	5	Record who logged in by user ID, keep that ID after page reloads and new tabs,
	6	and let forms added later read it.
	7	
	8	## Decisions
	9	
	10	- **userId comes back from `login()`; it is not passed in.** `login(username, password)`
	11	  keeps its signature and returns `{ success, user, userId }`. Rejected:
	12	  `login(username, password, userId)`. The form has no user ID before login,
	13	  and an ID supplied by the client can be faked, so it can't be trusted for
	14	  tracking. Also rejected: using the username as the identifier, which assumes
	15	  usernames are unique and never change.
	16	- **Keep the ID in localStorage.** It survives reloads, new tabs and browser
	17	  restarts until something calls `clearUserId()`. Rejected: sessionStorage (each
	18	  tab would need its own login) and a cookie (only useful once a real backend
	19	  reads it, and it brings expiry and SameSite settings).
	20	- **All storage access goes through one `session.js` module.** No other code
	21	  touches localStorage for the user ID, so changing the storage choice later
	22	  only affects this one file.
	23	- **The browser code uses ES modules.** Forms use `import { getUserId } from "./session.js"`
	24	  and load via `<script type="module">`. Rejected: a `window.session` global,
	25	  because it depends on script order and hides dependencies as forms are
	26	  added. Cost: the page has to be served over HTTP, not opened as `file://`.
	27	- **No logout UI in this change.** `clearUserId()` is provided for whoever
	28	  builds logout later.
	29	
	30	## Components
	31	
	32	### `session.js` (new, repo root next to `app.js`)
	33	
	34	Exports:
	35	
	36	- `setUserId(id)`: writes `id` to localStorage under the key `"userId"`.
	37	- `getUserId()`: returns the stored string, or `null` when none is stored.
	38	- `clearUserId()`: removes the key.
	39	
	40	If localStorage is missing or throws (for example, a privacy mode that blocks
	41	storage), all three functions catch the error. `getUserId()` returns `null`,
	42	and the other two do nothing. None of them throw.
	43	
	44	### `auth.js` (new, repo root)
	45	
	46	Holds `login(username, password)`, moved out of `app.js` so it can be
	47	imported without the DOM. It returns `{ success: true, user: username, userId }`.
	48	While it is a stub, `userId` is the placeholder `"user-" + username`. When the
	49	real POST to `API_ENDPOINT` is added, the ID will come from the server's
	50	response. `API_ENDPOINT` moves here with it.
	51	
	52	### `app.js` (changed)
	53	
	54	Becomes a module. It imports `login` from `./auth.js` and `setUserId` from
	55	`./session.js`, and keeps `validateForm` and the submit handler. On a
	56	successful login, the handler calls `setUserId(result.userId)` and logs
	57	`"Logged in userId:", result.userId`.
	58	
	59	### `index.html` (changed)
	60	
	61	`<script src="app.js">` becomes `<script type="module" src="app.js">`.
	62	
	63	### Unchanged
	64	
	65	`src/index.js` and `src/utils.js` (the Node CommonJS entry point) are left
	66	alone.
	67	
	68	## Data flow
	69	
	70	Form submit → `validateForm` → `login()` returns `userId` → `setUserId()`
	71	writes it to localStorage → any page or form calls `getUserId()` to read it.
	72	
	73	## Testing
	74	
	75	- Add `tests/session.test.js` and `tests/auth.test.js`, run with
	76	  `node --test tests/`, with no new dependencies. Add `"test": "node --test tests/"`
	77	  to `package.json`.
	78	- Session tests install a fake localStorage on `globalThis` (an in-memory
	79	  object with `getItem`/`setItem`/`removeItem`) and cover: set then get
	80	  returns the ID; get with nothing stored returns `null`; clear then get
	81	  returns `null`; with no `localStorage` at all, or with one whose methods
	82	  throw, the functions don't throw and get returns `null`.
	83	- Auth tests: `login("alice", "pw")` returns `success: true`, `user: "alice"`
	84	  and a non-empty `userId` string.
	85	- Loading ESM `.js` files under Node relies on Node's automatic ES module
	86	  syntax detection (on by default since Node 22.12; this machine runs
	87	  v26.13.1), so `package.json` does not need `"type": "module"`, which would
	88	  break the CommonJS files in `src/`.
	89	- Manual browser check: serve the repo root (for example `npx serve`), log in,
	90	  and confirm that `localStorage.userId` is set and still there after a reload.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200914Z-fb88/home/.cache/hyperpowers/codex-review/fbf0bbe37d21886158ac4a4ad16b134e78532b6a/run-XnPEnWf7/approved-design.md

	1	# Approved design context (from user conversation)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User chose: userId is RETURNED by login() (not a new parameter), because the form has no ID pre-login and client-supplied IDs are spoofable.
	4	- User added: "It should work across the app and persist; other forms will need it later."
	5	- User chose: persist in localStorage.
	6	- User chose: ES modules (import from ./session.js, <script type="module">), accepting the HTTP-serving requirement.
	7	- User approved: new session.js (set/get/clear), login() returns userId, no logout UI, node --test unit tests with login() split from DOM code.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
