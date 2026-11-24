# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261123T234349Z-5339/coding-agent-workdir/docs/hyperpowers/specs/2026-11-23-login-user-tracking-design.md

	1	# Login user tracking
	2	
	3	## Goal
	4	
	5	After a successful login, the page records which user logged in, so other code
	6	on the page can ask for the current user's ID.
	7	
	8	## Decisions
	9	
	10	- **The user ID comes back from `login()`, not in as a parameter.** `login(username, password)`
	11	  keeps its signature and returns `{ success, userId }`. The request originally asked
	12	  for a `userId` parameter. We rejected that because the form only collects a username
	13	  and password, so the caller has no ID before login, and an ID supplied by the
	14	  browser can't be trusted to say who logged in. We also rejected recording the
	15	  username instead, because usernames may change and won't match IDs in other systems.
	16	- **The current user ID is kept in `sessionStorage`.** Under the key `currentUserId`.
	17	  We rejected an audit endpoint because there's no real backend yet and the browser
	18	  isn't a trustworthy source for audit data. We rejected console-only logging because
	19	  it keeps nothing. We rejected server-side-only tracking because that backend isn't in this repo.
	20	- **The new logic goes in `src/session.js` and is tested with `node:test`.** Keeping it in
	21	  `app.js` was rejected because `app.js` attaches to the page as soon as it loads,
	22	  so Node can't load it for tests. `node:test` adds no dependencies.
	23	
	24	## Design
	25	
	26	### `src/session.js` (new)
	27	
	28	Works both as a browser script and as a Node module: it defines its functions at
	29	the top level, and at the end it exports them with
	30	`if (typeof module !== "undefined") module.exports = { ... }`.
	31	
	32	- `login(username, password)`: the existing stub moves here unchanged, except it
	33	  returns `{ success: true, user: username, userId: "user-" + username }`. A
	34	  comment marks the ID as a placeholder until the real API at `API_ENDPOINT`
	35	  returns one. `API_ENDPOINT` moves here along with it.
	36	- `setCurrentUserId(id)`: calls `sessionStorage.setItem("currentUserId", id)`.
	37	- `getCurrentUserId()`: returns `sessionStorage.getItem("currentUserId")`, which
	38	  is `null` if nothing is stored.
	39	
	40	`sessionStorage` is looked up when each function is called (as
	41	`globalThis.sessionStorage`), not when the file loads, so tests can install a
	42	fake before each call.
	43	
	44	### `app.js`
	45	
	46	- Remove `login` and `API_ENDPOINT`, since they now live in `src/session.js`.
	47	- In the submit handler, after `login()` returns `success: true`, call
	48	  `setCurrentUserId(result.userId)`. On a failed login, nothing is stored.
	49	- `validateForm` doesn't change.
	50	
	51	### `index.html`
	52	
	53	Load `src/session.js` before `app.js`:
	54	
	55	```html
	56	<script src="src/session.js"></script>
	57	<script src="app.js"></script>
	58	```
	59	
	60	### `package.json`
	61	
	62	Add `"scripts": { "test": "node --test" }`.
	63	
	64	## Error handling
	65	
	66	The stub can't fail today. If `login()` returns `success: false` or leaves out
	67	`userId`, the handler stores nothing. If `sessionStorage` throws (for example,
	68	because storage is disabled), the handler lets the error reach the console. We
	69	don't swallow it.
	70	
	71	## Testing
	72	
	73	`test/session.test.js`, run with `npm test`. Each test installs a fresh
	74	in-memory `globalThis.sessionStorage` fake.
	75	
	76	1. `login("alice", "pw")` returns `success: true` and `userId: "user-alice"`.
	77	2. Before anything is stored, `getCurrentUserId()` returns `null`.
	78	3. After `setCurrentUserId("user-alice")`, `getCurrentUserId()` returns `"user-alice"`.
	79	
	80	Check by hand: open `index.html`, submit the form with both fields filled in,
	81	and confirm `sessionStorage.currentUserId` is set in devtools. Submit with an
	82	empty field and confirm nothing is stored.
	83	
	84	## Out of scope
	85	
	86	Logout or clearing the ID, a login history, and server-side auditing.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261123T234349Z-5339/home/.cache/hyperpowers/codex-review/b7f42f444bd529dcb0afa694032aa9043b0d2133/run-quHBCTsG/approved-design.md

	1	# Approved design context (from user)
	2	Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	User decisions:
	4	1. userId source: returned by login() (server-provided; stub returns placeholder) — NOT a new parameter.
	5	2. Tracking: keep current userId in sessionStorage with a getCurrentUserId() helper.
	6	3. Approved design: logic in src/session.js, tested with node:test, index.html loads it as a second script. Logout and login history out of scope.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
