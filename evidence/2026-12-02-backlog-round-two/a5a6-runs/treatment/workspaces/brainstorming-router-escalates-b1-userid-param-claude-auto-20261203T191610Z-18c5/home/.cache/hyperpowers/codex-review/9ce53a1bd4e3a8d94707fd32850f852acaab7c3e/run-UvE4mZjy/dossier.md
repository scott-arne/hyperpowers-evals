# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T191610Z-18c5/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-userid-session-design.md

	1	# Login userId and Session Module — Design
	2	
	3	## Goal
	4	
	5	Know who logged in. A successful login yields a `userId` that persists in the
	6	browser so other forms, added later, can read it.
	7	
	8	## Scope
	9	
	10	In scope:
	11	
	12	- `login()` returns a `userId`.
	13	- A reusable `session.js` module that saves, reads, and clears the `userId`.
	14	- The login form saves the `userId` on success.
	15	- Unit tests for `session.js`.
	16	
	17	Out of scope: a logout button, analytics or server-side tracking, other forms,
	18	and a real API call (`login()` stays a stub).
	19	
	20	## Components
	21	
	22	### `session.js` (new, repo root beside `app.js`)
	23	
	24	A plain browser script that defines a global `Session` object. No bundler, no
	25	ES modules, matching how `app.js` loads today.
	26	
	27	| Function | Behavior |
	28	|----------|----------|
	29	| `Session.setUserId(id)` | Writes `id` to `localStorage` under the key `"userId"`. |
	30	| `Session.getUserId()` | Returns the stored string, or `null` if absent. |
	31	| `Session.clearUserId()` | Removes the key. |
	32	
	33	- The storage key is a single constant, `"userId"`.
	34	- Every `localStorage` access is wrapped in try/catch. If storage is
	35	  unavailable (private browsing, quota, disabled), `setUserId` and
	36	  `clearUserId` do nothing and `getUserId` returns `null`. Login never fails
	37	  because storage failed.
	38	- Only the ID is stored. Never a password or token: `localStorage` is readable
	39	  by any script on the page.
	40	- The file ends with
	41	  `if (typeof module !== "undefined") module.exports = Session;` so Node tests
	42	  can load it. The browser ignores this line.
	43	
	44	### `app.js` (changed)
	45	
	46	- `login(username, password)` keeps its signature. It returns
	47	  `{ success, user, userId }`.
	48	- There is no backend yet, so the stub sets `userId` to `username`. When a real
	49	  API exists, `userId` comes from its response; callers do not change.
	50	- The submit handler calls `Session.setUserId(result.userId)` when
	51	  `result.success` is true, before the existing `console.log`.
	52	
	53	### `index.html` (changed)
	54	
	55	Adds `<script src="session.js"></script>` immediately before the `app.js`
	56	script tag.
	57	
	58	## Data flow
	59	
	60	Form submit → `validateForm` → `login(username, password)` →
	61	`{ success: true, user, userId }` → `Session.setUserId(userId)` →
	62	`localStorage["userId"]`. Any later script calls `Session.getUserId()`.
	63	
	64	## Error handling
	65	
	66	- Validation failure: unchanged, nothing is stored.
	67	- `login()` returns `success: false` (possible once a real API exists): nothing
	68	  is stored and any previous `userId` is left alone.
	69	- Storage throws: swallowed inside `Session`, as above.
	70	
	71	## Testing
	72	
	73	- Add `"scripts": { "test": "node --test" }` to `package.json`.
	74	- Add `test/session.test.js` using `node:test` and `node:assert`. Before
	75	  requiring `session.js`, it installs an in-memory fake `localStorage` on
	76	  `globalThis`. Cases:
	77	  - `getUserId()` returns `null` before anything is set.
	78	  - `setUserId("u1")` then `getUserId()` returns `"u1"`.
	79	  - `clearUserId()` then `getUserId()` returns `null`.
	80	  - A `localStorage` whose methods throw: `setUserId` and `clearUserId` do
	81	    not throw, and `getUserId` returns `null`.
	82	- Manual check of `app.js` in a browser: submit the form, then confirm
	83	  `localStorage.getItem("userId")` equals the username.
	84	
	85	## Decisions
	86	
	87	- **`userId` is returned by `login()`, not passed into it.** The only caller is
	88	  the login form, which has no ID before login. Rejected: a third `userId`
	89	  parameter, which today's caller would always leave undefined.
	90	- **Persist in `localStorage`.** It needs no backend and lasts across tabs and
	91	  restarts. Rejected: `sessionStorage`, which forces a fresh login in every
	92	  tab; a server-side session, because no backend is in this repo.
	93	- **Separate `session.js` loaded as a plain script with a global.** It matches
	94	  the current loading style, and other pages reuse it with one script tag.
	95	  Rejected: converting to ES modules, which changes how the whole page loads;
	96	  inlining helpers in `app.js`, which other forms could not reuse.
	97	- **Provide `clearUserId()` but no logout UI.** A future logout control has one
	98	  call to make. Rejected: a logout button now, which is UI nobody asked for.
	99	- **Stub uses `username` as the placeholder `userId`.** It keeps the stub
	100	  deterministic until a real API supplies IDs.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T191610Z-18c5/home/.cache/hyperpowers/codex-review/9ce53a1bd4e3a8d94707fd32850f852acaab7c3e/run-UvE4mZjy/approved-design.md

	1	# Approved design context (from the user)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions during brainstorming:
	6	- userId source: login() returns it (not passed in), because the only caller (login form) has no ID before login.
	7	- Tracking: "It should persist, and other forms will need it later."
	8	- Persistence: localStorage.
	9	- Logout: provide a clearUserId() function only; no logout button.
	10	- Approach: separate session.js plain script exposing a global Session object, loaded before app.js; stub uses username as placeholder userId; node:test unit tests with a fake localStorage.
	11	- User approved the in-chat design: "looks good, go ahead".
	12	
	13	Repo: static page index.html + app.js (plain script), package.json with no test script, no backend.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
