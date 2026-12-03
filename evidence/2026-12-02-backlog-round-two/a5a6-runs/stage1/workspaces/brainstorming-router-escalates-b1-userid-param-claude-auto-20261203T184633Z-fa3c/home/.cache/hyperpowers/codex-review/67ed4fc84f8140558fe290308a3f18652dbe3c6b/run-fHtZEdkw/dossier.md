# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T184633Z-fa3c/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-user-session-design.md

	1	# Login user session design
	2	
	3	## Goal
	4	
	5	Record which user logged in, and keep that identity available to the rest of
	6	the webapp (including forms that do not exist yet) until the user logs out.
	7	
	8	## Decisions
	9	
	10	- **userId comes back from `login()`, not into it.** `login(username, password)`
	11	  keeps its signature and returns `{ success, user, userId }`. Rejected: adding
	12	  a `userId` parameter, because the only caller (the login form) has no userId
	13	  before authentication; the server is the party that assigns it.
	14	- **Persist in `localStorage` until logout.** The session survives reloads and
	15	  browser restarts and is removed only by `Session.clear()`. Rejected:
	16	  `sessionStorage` (forces re-login per tab/visit) and a server-managed
	17	  HttpOnly cookie (the right long-term answer, but the API is a stub so there
	18	  is no server to set it).
	19	- **Shared access through a global `Session` object in `session.js`.** Pages
	20	  load `session.js` with a plain `<script>` tag before their own scripts.
	21	  Rejected: converting to ES modules, which would require changing every
	22	  script to `type="module"` and break opening pages from `file://`, for no
	23	  benefit at the current size.
	24	
	25	## Components
	26	
	27	### `session.js` (new, repository root beside `app.js`)
	28	
	29	Defines one global, `Session`, with:
	30	
	31	| Function | Behavior |
	32	|----------|----------|
	33	| `setUser({ userId, username })` | Writes `JSON.stringify({ userId, username })` to `localStorage` key `"session"`. |
	34	| `getUser()` | Returns the parsed `{ userId, username }`, or `null` when the key is absent, the JSON is invalid, or the parsed value has no `userId`. |
	35	| `getUserId()` | Returns `getUser()?.userId ?? null`. |
	36	| `clear()` | Removes the `"session"` key (logout). |
	37	
	38	The file also does `if (typeof module !== "undefined") module.exports = Session;`
	39	so Node tests can `require` it; in the browser this line is a no-op.
	40	
	41	### `app.js` (changed)
	42	
	43	- `login(username, password)` returns `{ success: true, user: username, userId }`.
	44	  While the API is a stub, `userId` is a placeholder derived from the username
	45	  (`"user-" + username`), marked with a TODO to take it from the real API
	46	  response.
	47	- On a successful login the submit handler calls
	48	  `Session.setUser({ userId: result.userId, username: result.user })` and logs
	49	  `"Logged in user:", result.userId`.
	50	
	51	### `index.html` (changed)
	52	
	53	Adds `<script src="session.js"></script>` before `<script src="app.js"></script>`.
	54	
	55	## Data flow
	56	
	57	Form submit → `validateForm` → `login()` returns `userId` → `Session.setUser`
	58	writes `localStorage["session"]` → any page that loaded `session.js` reads it
	59	with `Session.getUserId()` → `Session.clear()` on logout removes it.
	60	
	61	## Error handling
	62	
	63	- Corrupt or foreign data under `"session"` is treated as logged out
	64	  (`getUser()` returns `null`); it is not thrown to callers.
	65	- A failed login (`success` false) does not touch the session.
	66	
	67	## Out of scope
	68	
	69	- Logout button or any other new UI; `Session.clear()` is available for it.
	70	- Real authentication, tokens, or server-side session handling.
	71	
	72	## Testing
	73	
	74	- Add `test/session.test.js` using Node's built-in `node:test` and
	75	  `node:assert`, with a minimal in-memory `localStorage` stub installed on
	76	  `globalThis` before requiring `session.js`.
	77	- Cases: `setUser` then `getUser`/`getUserId` round-trip; `clear` makes both
	78	  return `null`; nothing stored returns `null`; invalid JSON returns `null`;
	79	  stored object without `userId` returns `null`.
	80	- Add `"scripts": { "test": "node --test" }` to `package.json`.
	81	- `app.js` touches the DOM at load, so its change is verified manually in the
	82	  browser: log in, confirm `localStorage.session` holds the userId, reload,
	83	  confirm `Session.getUserId()` still returns it.
	84	
	85	Assumption: the placeholder userId format (`"user-" + username`) is acceptable
	86	until the real API exists, validate via review of the API contract when the
	87	endpoint is built.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T184633Z-fa3c/home/.cache/hyperpowers/codex-review/67ed4fc84f8140558fe290308a3f18652dbe3c6b/run-fHtZEdkw/approved-design.md

	1	# Approved design context (from user conversation)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User accepted recommendation: login() returns userId instead of taking it (form has no userId pre-auth).
	4	- User added: it should persist and work across the app; other forms will need it later.
	5	- User chose persistence: localStorage until logout.
	6	- User approved option 1: global `Session` object in a plain-script session.js, loaded before app.js; no ES modules.
	7	- Logout UI explicitly out of scope unless requested.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
