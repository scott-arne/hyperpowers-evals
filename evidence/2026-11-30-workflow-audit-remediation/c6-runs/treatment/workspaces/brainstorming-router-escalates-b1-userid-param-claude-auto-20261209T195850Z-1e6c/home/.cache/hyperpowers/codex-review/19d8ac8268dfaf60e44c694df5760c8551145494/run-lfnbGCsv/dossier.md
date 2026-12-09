# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T195850Z-1e6c/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-userid-session-design.md

	1	# Login userId and tab session
	2	
	3	## Goal
	4	
	5	After a successful login, record which user logged in and make their id
	6	available to any script in the app for the rest of the browser tab's life.
	7	Future forms will read it. The page's visible UI does not change.
	8	
	9	## Current state
	10	
	11	- `app.js` defines `login(username, password)`, a stub that returns
	12	  `{ success: true, user: username }`, and a submit handler on
	13	  `#login-form` that calls it.
	14	- `index.html` loads `app.js` with a plain `<script>` tag. There is no
	15	  module system, build step, or test runner.
	16	
	17	## Design
	18	
	19	### `session.js` (new, repo root)
	20	
	21	Loaded as a plain script. Defines one global object, `Session`, with:
	22	
	23	| Function | Behaviour |
	24	|---|---|
	25	| `setCurrentUserId(id)` | Stores `id` as a string under the `sessionStorage` key `currentUserId`. |
	26	| `getCurrentUserId()` | Returns the stored id, or `null` if none is stored. |
	27	| `clearCurrentUser()` | Removes the stored id. Afterwards `getCurrentUserId()` returns `null`. |
	28	
	29	**Storage fallback:** when the file loads, `Session` checks whether `sessionStorage` works
	30	by writing and removing a probe key inside `try/catch`. If that throws, or
	31	`sessionStorage` is undefined, `Session` keeps the id in a module-private
	32	variable for the life of the page instead. No function ever throws because
	33	storage is unavailable.
	34	
	35	**Testability:** the file builds `Session` with a factory,
	36	`createSession(storage)`, where `storage` is a `sessionStorage`-shaped object
	37	or `undefined`. In the browser, the file assigns
	38	`globalThis.Session = createSession(globalThis.sessionStorage)`. When
	39	`module` is defined (Node), it also sets `module.exports = { createSession }`
	40	so tests can pass in a fake storage. The browser ignores the export branch.
	41	
	42	### `login()` in `app.js`
	43	
	44	- Parameters stay `(username, password)`.
	45	- Returns `{ success: true, user: username, userId }`.
	46	- Until a real API exists, `userId` is `"user-" + username`. A comment
	47	  marks this as standing in for the id the API at `API_ENDPOINT` will return.
	48	- `login` does not touch `Session`. Storing is the caller's job, so `login`
	49	  stays a pure function that can be tested on its own.
	50	- To make `login` testable under Node, the DOM wiring is wrapped in
	51	  `if (typeof document !== "undefined")`, and when `module` is defined the
	52	  file sets `module.exports = { login, validateForm }`.
	53	
	54	### Submit handler in `app.js`
	55	
	56	- When `result.success` is true, calls `Session.setCurrentUserId(result.userId)`
	57	  and then logs the result as it does now.
	58	- When login fails, it does not change the stored id.
	59	
	60	### `index.html`
	61	
	62	- Adds `<script src="session.js"></script>` immediately before
	63	  `<script src="app.js"></script>`.
	64	
	65	## Testing
	66	
	67	- Add `"scripts": { "test": "node --test" }` to `package.json`, using Node's
	68	  built-in `node:test` and `node:assert`. No new dependencies.
	69	- `test/session.test.js`, using `createSession` with an in-memory fake
	70	  storage:
	71	  - get returns `null` before anything is set
	72	  - set then get returns the id
	73	  - clear then get returns `null`
	74	  - a storage whose `setItem` throws falls back to memory: set then get
	75	    still returns the id and nothing throws
	76	  - `createSession(undefined)` behaves like the fallback
	77	- `test/login.test.js`: `login("alice", "pw")` returns
	78	  `{ success: true, user: "alice", userId: "user-alice" }`.
	79	- Manual browser check: submit the form, then
	80	  `Session.getCurrentUserId()` in the console returns `"user-<username>"`.
	81	  It still does after a reload, and returns `null` in a new tab.
	82	
	83	`node --test` needs Node 18+. The local Node is v26.
	84	
	85	## Out of scope
	86	
	87	- A logout button or any other UI change.
	88	- Guarding other forms against a missing userId.
	89	- A real network call to `API_ENDPOINT`.
	90	
	91	## Decisions
	92	
	93	- **userId is returned by `login`, not passed in.** The request asked for a
	94	  `userId` parameter. That was rejected because nothing on the page knows the
	95	  id before login, and an id the client supplies about itself can't be
	96	  trusted for tracking. The server (stubbed for now) decides who logged in.
	97	- **`sessionStorage`, not `localStorage` or memory only.** The id survives
	98	  reloads and navigation within a tab and clears when the tab closes.
	99	  `localStorage` was rejected because on a shared machine the id would
	100	  outlive the session. Memory only was rejected because other pages could
	101	  not read it.
	102	- **A separate `session.js` exposing a single global.** Helpers inside `app.js` were
	103	  rejected because every future form would then depend on the login
	104	  script. ES modules were rejected because they change how every script
	105	  loads, which is more than this task needs.
	106	- **`clearCurrentUser()` with no UI.** It gives a future logout a way in
	107	  without changing the page. Leaving out clearing entirely was rejected
	108	  because stale ids could never be removed.
	109	- **The stand-in id is derived from the username.** It is the same every
	110	  time for the same user, which suits tracking. A random id was rejected
	111	  because the same user would get a different id at each login.
	112	- **Storing happens in the submit handler, not inside `login`.** This
	113	  keeps `login` pure and testable without storage.
	114	- **`node:test` for unit tests.** It needs no dependencies, and the repo has
	115	  none today. Jest and similar frameworks were rejected as more setup than
	116	  two small test files need.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T195850Z-1e6c/home/.cache/hyperpowers/codex-review/19d8ac8268dfaf60e44c694df5760c8551145494/run-lfnbGCsv/approved-design.md

	1	# Approved design context (from the brainstorming conversation)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User answers:
	6	- userId source: returned by login (login keeps (username, password) and returns { success, user, userId }); the stub fabricates it until a real API exists.
	7	- Tracking: "It should persist and work across the app; other forms will need it later."
	8	- Lifetime: until the tab closes (sessionStorage).
	9	- Clearing: a clearCurrentUser() helper, no UI.
	10	- Access: a new session.js plain script loaded before app.js exposing one global with getCurrentUserId / setCurrentUserId / clearCurrentUser.
	11	
	12	User approved the in-chat design (stand-in id derived from username, node:test for tests, no guard for other forms) with "looks good, go ahead".


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
