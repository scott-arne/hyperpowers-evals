# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261123T234334Z-ecf7/coding-agent-workdir/docs/hyperpowers/specs/2026-11-23-session-userid-design.md

	1	# Session userId Design
	2	
	3	Date: 2026-11-23
	4	
	5	## Goal
	6	
	7	Record which user logged in, keep that userId for the life of the browser tab, and let other forms in the app read it later.
	8	
	9	The original request was to add a `userId` parameter to `login()`. The login form (`app.js`) has no userId before login; the ID comes back from the server once login succeeds. So `login(username, password)` keeps its signature, obtains the userId from the login result, and stores it in a shared session helper.
	10	
	11	## Decisions
	12	
	13	- **Shared `session.js` helper loaded as a plain script.** A global `Session` object, included with a `<script>` tag before `app.js`. Rejected: an ES module (would force `app.js` and every future form to become modules and stop the page loading from `file://`); direct `sessionStorage` access from each form (repeats the key and format in every caller, so changing either means editing all of them).
	14	- **Persist in `sessionStorage`.** The userId survives reloads and navigation within the tab and is cleared when the tab closes. Rejected: `localStorage` (survives browser restarts and spans tabs, needs a logout flow); in-memory only (lost on reload, invisible to other pages).
	15	- **userId comes from the login result, not a caller parameter.** `login(username, password)` keeps its signature. Rejected: `login(username, password, userId)`, because no caller has the ID before login.
	16	- **Stub userId is `"user-" + username`.** Stable per username until a real API supplies IDs, so repeat logins by the same person record the same ID.
	17	- **Unit tests with Node's built-in runner.** `node --test` plus the `vm` module, no dependencies. Rejected for now: lint/format tooling and end-to-end browser tests (not selected).
	18	
	19	## Global Constraints
	20	
	21	- No runtime or dev dependencies. Tests run with `npm test` (`node --test`).
	22	- The page must keep working when opened directly from disk (classic scripts, no build step).
	23	
	24	## Components
	25	
	26	### `session.js` (new, repo root beside `app.js`)
	27	
	28	Defines one global, `Session`:
	29	
	30	- `Session.setUserId(id)`: stores `id` under the `sessionStorage` key `webapp.userId`. Ignores values that are not non-empty strings.
	31	- `Session.getUserId()`: returns the stored ID, or `null` when none is stored.
	32	- `Session.clear()`: removes the stored ID. Exists for a future logout; nothing calls it yet.
	33	
	34	If accessing `sessionStorage` throws (storage blocked by browser settings), `Session` keeps the value in a module-local variable instead. Login still works for the current page; the ID does not survive a reload.
	35	
	36	### `index.html`
	37	
	38	Adds `<script src="session.js"></script>` immediately before the existing `<script src="app.js"></script>`.
	39	
	40	### `app.js`
	41	
	42	- New top-level `requestLogin(username, password)` returns the stub result `{ success: true, user: username, userId: "user-" + username }`. A real API call replaces its body later.
	43	- `login` calls `requestLogin` to get the result.
	44	- On a successful result, `login` calls `Session.setUserId(result.userId)` and logs `Logged in: <username> (<userId>)`.
	45	- On a failed result, `login` stores nothing and leaves any existing userId in place.
	46	- The return value is the result object, so the submit handler is unchanged.
	47	
	48	### Future forms
	49	
	50	Read the current user with `Session.getUserId()` and treat `null` as not logged in.
	51	
	52	## Data Flow
	53	
	54	1. User submits the login form.
	55	2. Submit handler validates and calls `login(username, password)`.
	56	3. `login` gets a result (stub today, API response later) containing `userId`.
	57	4. On success, `login` calls `Session.setUserId(userId)`, which writes `sessionStorage["webapp.userId"]`.
	58	5. Any later code on any page in the same tab calls `Session.getUserId()`.
	59	
	60	## Error Handling
	61	
	62	- `sessionStorage` throws: fall back to in-memory storage for the page.
	63	- Login fails: no write; an existing userId stays.
	64	- Empty, missing, or non-string userId: `setUserId` ignores it.
	65	- Second successful login in the same tab: overwrites the stored ID (account switch).
	66	
	67	## Testing
	68	
	69	`package.json` gets `"scripts": { "test": "node --test" }`. Tests live in `test/`.
	70	
	71	`test/session.test.js` loads `session.js` into a `vm` context with a fake `sessionStorage` and checks:
	72	
	73	- set then get returns the ID
	74	- get returns `null` when nothing is stored
	75	- `clear` removes the ID
	76	- empty strings, `undefined`, and numbers are ignored
	77	- when the fake `sessionStorage` throws, set/get still work in memory
	78	
	79	`test/login.test.js` loads `session.js` and `app.js` into one `vm` context with a stub `document` (enough for `getElementById(...).addEventListener`) and fake `sessionStorage`, and checks:
	80	
	81	- a successful `login("alice", "pw")` stores `"user-alice"`
	82	- a failed login leaves a previously stored ID unchanged. The stub always succeeds, so this test overrides `requestLogin` (below) in the `vm` context to return `{ success: false }`.
	83	
	84	To make the failure path testable, `app.js` moves the stubbed result into a top-level function `requestLogin(username, password)`, which `login` calls by its global name. Today it returns the stub result; later it does the real POST to `API_ENDPOINT`.
	85	
	86	Manual browser check: log in, reload, confirm `Session.getUserId()` in the console returns the ID; close and reopen the tab, confirm it returns `null`.
	87	
	88	## Out of Scope
	89	
	90	- Logout UI.
	91	- Sending login events to a backend or analytics service.
	92	- A real login API call.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261123T234334Z-ecf7/home/.cache/hyperpowers/codex-review/557874386b1cc55667214542c3e87a20870371c6/run-YbsgG6uO/approved-design.md

	1	# Approved design context (from the user, this session)
	2	
	3	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	- Clarification from user: the userId should persist and work across the app; other forms will need it later.
	5	- Persistence: until the tab closes (sessionStorage). User-selected.
	6	- Approach: A, a session.js plain script exposing a global Session helper. User-selected over ES module and direct sessionStorage.
	7	- Section 1 (components and data flow): approved by user. login keeps signature; userId comes from the login result; stub ID "user-" + username.
	8	- Section 2 (error handling): approved by user.
	9	- Tooling: unit tests with node --test only. Lint/format and e2e not selected.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
