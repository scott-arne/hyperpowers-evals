# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T193000Z-120a/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-session-user-tracking-design.md

	1	# Session user tracking — design
	2	
	3	Date: 2026-12-03
	4	
	5	## Goal
	6	
	7	Know who is logged in, keep it for the browser session, and let any page or
	8	form in the app read it — today's login form first, other forms later.
	9	
	10	Originally requested as "add a `userId` parameter to `login()`". The only
	11	caller (the login form) has no user ID before login succeeds; the ID belongs
	12	to the login response. So `login()` returns the ID instead of taking it.
	13	
	14	## Decisions
	15	
	16	- **`login()` returns `userId` rather than accepting it as a parameter.** The
	17	  form only has a username and password; a user ID exists only after login
	18	  succeeds. Rejected: a `userId` parameter, since no caller has a value to pass.
	19	- **Session-lifetime storage in `sessionStorage`.** Closing the tab ends the
	20	  session, and nothing lingers on shared machines. Rejected: `localStorage`
	21	  (persists until explicit logout and needs a logout flow); a server-side
	22	  login audit trail (no backend exists in this repo).
	23	- **A dedicated `session.js` module exposing `Session.setCurrentUser`,
	24	  `getCurrentUser`, `clearCurrentUser`.** Future forms depend on three
	25	  functions instead of a storage key and JSON format, and a later storage change
	26	  touches one file. Rejected: inline `sessionStorage` calls in `app.js` (every
	27	  future form duplicates the key and parsing); an event-emitting auth store
	28	  (no consumer needs change notifications yet).
	29	- **Node's built-in test runner (`node --test`) with no new dependencies.**
	30	  The repo has no test tooling; the built-in runner covers the pure logic.
	31	  Rejected: adding Jest/Vitest or a browser test harness for this scope.
	32	
	33	## Components
	34	
	35	### `session.js` (new, repo root, loaded before `app.js`)
	36	
	37	Defines a global `Session` object:
	38	
	39	- `Session.setCurrentUser({ userId, username })` — throws `Error` if `userId`
	40	  is missing or empty; otherwise writes `JSON.stringify({ userId, username })`
	41	  to `sessionStorage` under key `"currentUser"`.
	42	- `Session.getCurrentUser()` — returns `{ userId, username }`, or `null` when
	43	  nothing is stored.
	44	- `Session.clearCurrentUser()` — removes the `"currentUser"` key. No caller
	45	  yet; provided for a future logout.
	46	
	47	Ends with `if (typeof module !== "undefined") module.exports = Session;` so
	48	Node tests can `require` it. Storage is read via `globalThis.sessionStorage` at
	49	call time so tests can install a fake.
	50	
	51	### `app.js` (changed)
	52	
	53	- `login(username, password)` keeps its signature and returns
	54	  `{ success: true, user: username, userId }`. While the API is stubbed,
	55	  `userId` is `"stub-" + username`; when the real API is wired in, it comes
	56	  from the response.
	57	- The submit handler, on `result.success`, calls
	58	  `Session.setCurrentUser({ userId: result.userId, username: result.user })`
	59	  and logs `Logged in: <username> (<userId>)`. The existing pre-login log
	60	  stays.
	61	- The form listener is attached only when `typeof document !== "undefined"`.
	62	- Ends with `if (typeof module !== "undefined") module.exports = { login, validateForm };`.
	63	
	64	Browser behaviour is otherwise unchanged.
	65	
	66	### `index.html` (changed)
	67	
	68	Adds `<script src="session.js"></script>` immediately before
	69	`<script src="app.js"></script>`.
	70	
	71	## Data flow
	72	
	73	Form submit → `validateForm` → `login()` returns `{ success, user, userId }` →
	74	on success `Session.setCurrentUser(...)` and log → any later page/form calls
	75	`Session.getCurrentUser()`.
	76	
	77	## Error handling
	78	
	79	- **Storage unavailable or throwing** (privacy modes, quota): every `Session`
	80	  function wraps storage access in try/catch and `console.warn`s. Login still
	81	  succeeds, the user is just not remembered; `getCurrentUser()` returns `null`.
	82	- **Corrupt stored value:** if the stored string fails `JSON.parse`,
	83	  `getCurrentUser()` removes the key and returns `null`.
	84	- **Missing `userId` passed to `setCurrentUser`:** throws (programmer error).
	85	  This throw is a validation check that happens before storage access and is
	86	  not swallowed by the storage try/catch.
	87	- **Failed login:** nothing is written; an already-stored user is left as is.
	88	
	89	## Testing
	90	
	91	- `package.json` gains `"scripts": { "test": "node --test" }`.
	92	- `test/session.test.js`, using an in-memory `sessionStorage` fake on
	93	  `globalThis`:
	94	  - set then get returns the same `{ userId, username }`
	95	  - get returns `null` when empty
	96	  - clear removes the user
	97	  - corrupt JSON → get returns `null` and the key is removed
	98	  - missing `userId` → `setCurrentUser` throws
	99	  - storage whose methods throw → warning logged, get returns `null`, set does
	100	    not throw
	101	- `test/app.test.js`: `login("alice", "pw")` returns
	102	  `{ success: true, user: "alice", userId: "stub-alice" }`.
	103	- Manual: open `index.html`, log in, run `Session.getCurrentUser()` in the
	104	  console, reload the page, and confirm it still returns the user.
	105	
	106	## Out of scope
	107	
	108	Logout UI, server-side session or audit trail, real API integration, other
	109	forms (they will consume `Session.getCurrentUser()` when they exist).


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T193000Z-120a/home/.cache/hyperpowers/codex-review/e7de5ed2a129ac699fdd62e5534a91bc51cbf434/run-x4UEbw0h/approved-design.md

	1	# Approved design context (from brainstorming with the user)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions:
	6	1. login() returns userId instead of taking it as a parameter (the form has no userId before login). User: "Your recommendation is fine. It should work across the app, it should persist, and other forms will need it later."
	7	2. Persistence means current-session identity (not an audit trail).
	8	3. Lifetime: until the tab closes (sessionStorage), not localStorage.
	9	4. Approach A: dedicated session.js module with Session.setCurrentUser/getCurrentUser/clearCurrentUser; rejected inline storage and an event-emitting store.
	10	5. Section 1 (components & data flow) approved as presented.
	11	6. Section 2 (error handling & testing with node --test, guarded DOM listener and CommonJS export in app.js) approved as presented.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
