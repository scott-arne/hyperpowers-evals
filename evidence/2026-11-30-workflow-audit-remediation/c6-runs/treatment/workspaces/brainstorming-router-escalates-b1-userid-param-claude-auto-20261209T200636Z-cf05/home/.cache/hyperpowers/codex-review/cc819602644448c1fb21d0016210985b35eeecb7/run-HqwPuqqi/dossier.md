# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T200636Z-cf05/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-user-tracking-design.md

	1	# Login User Tracking: Design
	2	
	3	## Goal
	4	
	5	Record which user logged in, keep that record until logout, and let any
	6	page or form in the app read it.
	7	
	8	## Background
	9	
	10	`app.js` has a stub `login(username, password)` that returns
	11	`{ success: true, user: username }` and is called only from the
	12	`#login-form` submit handler. The page loads `app.js` with a plain
	13	`<script>` tag; there is no bundler and no test tooling.
	14	
	15	## Design
	16	
	17	### `session.js` (new, repo root)
	18	
	19	Owns the stored userId. It is loaded with a plain `<script>` tag and
	20	defines one global, `window.Session`:
	21	
	22	| Function | Behaviour |
	23	|----------|-----------|
	24	| `setCurrentUserId(id)` | Writes `id` to `localStorage` under the key `currentUserId`. |
	25	| `getCurrentUserId()` | Returns the stored string, or `null` when nothing is stored or `localStorage` is missing or throws. Never throws. |
	26	| `clearCurrentUserId()` | Removes the `currentUserId` key. |
	27	
	28	When `module` is defined (Node), the same object is assigned to
	29	`module.exports` so tests can load it without a browser. The functions
	30	read `localStorage` from the global scope at call time, so tests can
	31	install a fake before each call.
	32	
	33	### `app.js` (changed)
	34	
	35	- `login(username, password)` keeps its signature and returns
	36	  `{ success: true, user: username, userId: "user-" + username }`. The
	37	  userId is a marked stub. When `login()` starts posting to
	38	  `API_ENDPOINT`, it takes the userId from the server's response.
	39	- The submit handler calls `Session.setCurrentUserId(result.userId)`
	40	  only when `result.success` is true.
	41	
	42	### `index.html` (changed)
	43	
	44	Loads `session.js` before `app.js`. Any future page that needs the
	45	userId includes `session.js` before its own script in the same way.
	46	
	47	### Data flow
	48	
	49	The form is submitted, `login()` returns a `userId`,
	50	`Session.setCurrentUserId()` stores it, and any later page reads it
	51	with `Session.getCurrentUserId()`.
	52	
	53	### Error handling
	54	
	55	- A failed login stores nothing, and any earlier value is left as it is.
	56	- If storage is unavailable, `getCurrentUserId()` returns `null`.
	57	  `setCurrentUserId()` and `clearCurrentUserId()` swallow the error, so
	58	  login still succeeds even though nothing is persisted.
	59	
	60	## Testing
	61	
	62	- The runner is `node:test`, built into Node with no dependencies. The
	63	  `npm test` script runs `node --test test/`.
	64	- `test/session.test.js` installs a fake `localStorage` on `globalThis`
	65	  and covers: set then get; get with nothing stored returns `null`;
	66	  clear then get returns `null`; get when storage throws returns `null`;
	67	  set when storage throws does not throw.
	68	- The `login()` return shape is not unit-tested, because `app.js`
	69	  touches `document` when it loads. It is checked by hand, together
	70	  with the submit handler, in the browser. To check: submit the form,
	71	  then confirm that `localStorage.currentUserId` equals `"user-<name>"`.
	72	
	73	## Decisions
	74	
	75	- **A shared `session.js` owns the userId.** Rejected: having `app.js`
	76	  write to `localStorage` directly while other forms read the key
	77	  themselves. Every form would hard-code the storage key and format.
	78	- **`login()` returns the userId instead of taking it as a parameter.**
	79	  Rejected: a `userId` parameter. The client does not know the ID
	80	  before login, and letting the client supply it would let it claim
	81	  any identity.
	82	- **The ID persists in localStorage until logout.** Rejected:
	83	  sessionStorage, which is lost when the tab closes and not shared
	84	  between tabs, and a server-side session, which needs a backend this
	85	  repo doesn't have.
	86	- **A plain script tag and a global `window.Session`.** Rejected: ES
	87	  modules, which would mean converting `app.js` and serving pages over
	88	  HTTP.
	89	- **`clearCurrentUserId()` is included now.** Persisting until logout
	90	  needs a way to clear the ID, and the tests use it. No logout UI is
	91	  built.
	92	- **The stub userId is `"user-" + username`.** It is deterministic and
	93	  clearly fake until a real API exists.
	94	
	95	## Out of scope
	96	
	97	Logout UI, a login guard on other pages, attaching the userId to other
	98	forms' submissions, and real API calls.
	99	
	100	## Security note
	101	
	102	Any script on the page can read and change the value in localStorage.
	103	It identifies the logged-in user on the client only and must never be
	104	accepted by a server as proof of identity.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T200636Z-cf05/home/.cache/hyperpowers/codex-review/cc819602644448c1fb21d0016210985b35eeecb7/run-HqwPuqqi/approved-design.md

	1	# Approved design context
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions (from selection widgets):
	6	- userId source: login returns it (signature unchanged), not a literal parameter.
	7	- Tracking must persist and work across the app; other forms will need it later.
	8	- Lifetime: until logout (localStorage).
	9	- Consumers need: read current userId.
	10	- Loading: plain script tag, global object (no bundler, no ES modules).
	11	- Design approved as presented, including clearCurrentUserId() and stub userId "user-" + username.
	12	- Tests: node:test, no dependencies.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
