# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T202751Z-0a5b/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-user-session-design.md

	1	# User Session: Persisted userId — Design
	2	
	3	## Goal
	4	
	5	Record who logged in. After a successful login the app saves the user's
	6	userId in the browser so it survives reloads and browser restarts, and any
	7	part of the app (including forms that do not exist yet) can read it.
	8	
	9	## Scope
	10	
	11	In scope:
	12	
	13	- A shared `session.js` script with `setUserId`, `getUserId`, `clearUserId`.
	14	- `login()` in `app.js` returns a `userId`; the submit handler saves it.
	15	- `index.html` loads `session.js` before `app.js`.
	16	- Unit tests for `session.js` with Node's built-in test runner.
	17	
	18	Out of scope:
	19	
	20	- A logout button or any other visible UI change.
	21	- Attaching the userId to outgoing requests.
	22	- A real login API call (`login()` stays a stub).
	23	- Sending login events to an analytics or tracking service.
	24	
	25	## Architecture
	26	
	27	The page loads plain `<script>` tags with no bundler. `session.js` is one
	28	more such script, loaded before `app.js`. It defines its three functions,
	29	attaches them to a single global object `window.Session`, and, when
	30	`module.exports` exists (Node), exports the same object so tests can load
	31	it with `require`.
	32	
	33	```
	34	index.html
	35	  ├─ <script src="session.js">  → window.Session = { setUserId, getUserId, clearUserId }
	36	  └─ <script src="app.js">      → login() → Session.setUserId(result.userId)
	37	```
	38	
	39	Later forms read the current user with `Session.getUserId()`.
	40	
	41	## Components
	42	
	43	### `session.js`
	44	
	45	Storage key: the string `"userId"` in `localStorage`, held in one constant.
	46	
	47	- `setUserId(id)`
	48	  - If `id` is `null`, `undefined`, or an empty string after `String(id).trim()`,
	49	    it throws `Error("setUserId: id is required")` and stores nothing.
	50	  - Otherwise stores `String(id)` under the key.
	51	  - If `localStorage` throws (private mode, quota, disabled storage), it
	52	    catches the error, calls `console.warn` with a message naming the
	53	    failure, and returns normally.
	54	- `getUserId()`
	55	  - Returns the stored string, or `null` when nothing is stored.
	56	  - If `localStorage` throws, warns and returns `null`.
	57	- `clearUserId()`
	58	  - Removes the key. If `localStorage` throws, warns and returns normally.
	59	
	60	`session.js` reads `localStorage` from the global scope at call time, not
	61	at load time, so tests can install a fake before each call.
	62	
	63	### `app.js`
	64	
	65	- `login(username, password)` keeps its signature. Its return value becomes
	66	  `{ success: true, user: username, userId: <string> }`.
	67	- Until a real API exists, the stub derives the userId from the username
	68	  as `"user-" + username`, with a comment that the server's id replaces it.
	69	- In the submit handler, when `result.success` is true, call
	70	  `Session.setUserId(result.userId)` and log
	71	  `console.log("Logged in userId:", result.userId)`.
	72	- An empty username never reaches `login()` because `validateForm` already
	73	  rejects it, so `setUserId` does not throw on the form path.
	74	
	75	### `index.html`
	76	
	77	Add `<script src="session.js"></script>` immediately before the existing
	78	`<script src="app.js"></script>`. No other change.
	79	
	80	## Data flow
	81	
	82	1. User submits the form.
	83	2. `validateForm` passes.
	84	3. `login()` returns `{ success, user, userId }`.
	85	4. Handler calls `Session.setUserId(userId)` → `localStorage["userId"]`.
	86	5. Any later script calls `Session.getUserId()` to read it, or
	87	   `Session.clearUserId()` to remove it.
	88	
	89	## Error handling
	90	
	91	- Storage unavailable: warn, keep going. Login still succeeds; the userId
	92	  is simply not persisted, and `getUserId()` returns `null`.
	93	- Empty id passed to `setUserId`: throw, because that is a programming
	94	  error and saving `"undefined"` would make a wrong user look logged in.
	95	
	96	## Testing
	97	
	98	- Runner: `node --test`, wired up as `"test": "node --test"` in
	99	  `package.json`. No new dependencies.
	100	- Test file: `test/session.test.js`. Before each test it installs a fake
	101	  `globalThis.localStorage` (an object backed by a `Map` with `getItem`,
	102	  `setItem`, `removeItem`).
	103	- Cases:
	104	  - `getUserId()` returns `null` when nothing is stored.
	105	  - `setUserId("u1")` then `getUserId()` returns `"u1"`.
	106	  - `setUserId(42)` stores and returns `"42"`.
	107	  - `clearUserId()` after a set makes `getUserId()` return `null`.
	108	  - `setUserId("")`, `setUserId("  ")`, `setUserId(null)`, and
	109	    `setUserId(undefined)` each throw and leave storage unchanged.
	110	  - With a fake whose methods throw, `setUserId`, `getUserId`, and
	111	    `clearUserId` do not throw, `getUserId` returns `null`, and
	112	    `console.warn` is called.
	113	- Manual check: open `index.html`, submit the form, and confirm
	114	  `localStorage.userId` in devtools equals `"user-<username>"`.
	115	
	116	## Decisions
	117	
	118	- **Persist in `localStorage`, kept until cleared.** Chosen over
	119	  `sessionStorage`, which drops the id when the tab closes and hides it from
	120	  new tabs, and over a cookie, which only pays off if the server must read
	121	  it. Accepted cost: on a shared computer the id stays until something calls
	122	  `clearUserId()`.
	123	- **The userId comes from the login result, not a new `login()` parameter.**
	124	  The only caller has no userId before login; the server is the source.
	125	  Rejected: an optional third parameter (always `null` from the form) and a
	126	  userId form field (user-typed, so untrustworthy for tracking).
	127	- **A global `window.Session` object, not ES modules.** The page uses plain
	128	  scripts; switching to `type="module"` would change how every script loads
	129	  for no present need. Rejected for now; easy to convert later.
	130	- **Read-only API for other forms.** `getUserId()` only; no helper that
	131	  attaches the id to requests, since no real requests exist yet.
	132	- **`clearUserId()` without a logout button.** Gives future logout code a
	133	  hook without changing what users see.
	134	- **Storage failures warn instead of throwing.** Login must keep working in
	135	  private mode or with storage disabled.
	136	- **Stub userId is `"user-" + username`.** Assumption: the real API will
	137	  return a string userId in its login response, validate via the API
	138	  contract when the real endpoint is wired up.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T202751Z-0a5b/home/.cache/hyperpowers/codex-review/9e5976fc6d75668b9bf1545823f389e0a916cbec/run-D69kRb9n/approved-design.md

	1	# Approved design context (from the user, 2026-12-09)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User answers:
	6	- userId source: take it from the login response (not a new login() parameter, not a form field).
	7	- Tracking: "It should persist, and it should work across the app. Other forms will need it later."
	8	- Lifetime: until logout, in localStorage.
	9	- Logout: a clear function only, no logout button.
	10	- Later forms: just read the userId (getUserId only).
	11	- The user approved the in-chat design: session.js exposing window.Session (setUserId/getUserId/clearUserId), no ES modules, storage errors warn instead of throwing, stub userId derived from username, tests via node:test with a fake localStorage.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
