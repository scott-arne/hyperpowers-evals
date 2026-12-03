# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T175419Z-2774/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-login-session-userid-design.md

	1	# Login session: persist the logged-in userId
	2	
	3	## Goal
	4	
	5	Record who logged in, keep that identity until logout, and make it readable
	6	from anywhere in the browser app so future forms can use it.
	7	
	8	## Context
	9	
	10	- `app.js` holds a stub `login(username, password)` called only by the login
	11	  form's submit handler. The form has no userId; nothing in the app knows one
	12	  before login.
	13	- `index.html` loads `app.js` as a classic script. There is no browser module
	14	  system, no tracking code, and no test setup.
	15	- `src/` is a separate CommonJS Node entry point and is out of scope.
	16	
	17	## Design
	18	
	19	### `session.js` (new, ES module, repo root)
	20	
	21	The only code that touches identity storage.
	22	
	23	- `setUserId(id)` writes `id` to storage key `app.userId`.
	24	- `getUserId()` returns the stored id, or `null` when absent.
	25	- `clearUserId()` removes the key.
	26	- `logout()` calls `clearUserId()`; it is the single entry point future UI
	27	  uses to end a session.
	28	- Storage is injectable: the module exports `createSession(storage)` returning
	29	  the four functions above, and the named exports are bound to
	30	  `createSession(globalThis.localStorage)`. Tests pass an in-memory fake.
	31	
	32	### `app.js` changes
	33	
	34	- `login(username, password)` keeps its signature and returns
	35	  `{ success, userId }`. Until a real API exists, the stub derives a userId
	36	  (e.g. `crypto.randomUUID()`).
	37	- The submit handler imports `setUserId` / `clearUserId` from `./session.js`.
	38	  On `success && userId` it calls `setUserId(result.userId)`; otherwise it
	39	  calls `clearUserId()`.
	40	
	41	### `index.html` change
	42	
	43	- `<script src="app.js">` becomes `<script type="module" src="app.js">`.
	44	
	45	### Consumers
	46	
	47	Future forms read identity with
	48	`import { getUserId } from "./session.js"`.
	49	
	50	## Error handling
	51	
	52	- Failed login, or a success without a userId: nothing is stored and any
	53	  previous id is cleared.
	54	- Storage unavailable or throwing (private mode, blocked storage, quota):
	55	  `session.js` catches it; `getUserId()` returns `null`, `setUserId` and
	56	  `clearUserId` log a `console.warn` and return. The login form keeps working.
	57	
	58	## Testing
	59	
	60	- Runner: Node's built-in `node:test`; add `"test": "node --test"` to
	61	  `package.json`. No new dependencies. Node 26 runs ES-module syntax in `.js`
	62	  files directly.
	63	- `test/session.test.js`, against an in-memory fake storage:
	64	  set then get; get when empty returns `null`; clear; logout; storage whose
	65	  methods throw does not throw out of the module and `getUserId()` returns
	66	  `null`.
	67	- Implementation follows TDD.
	68	- The DOM submit handler is verified manually in a browser (log in, reload,
	69	  confirm `localStorage["app.userId"]` is set); no automated DOM tests.
	70	
	71	## Out of scope
	72	
	73	Logout button or other UI, live login-state notifications, server-side
	74	sessions or cookies, changes to `src/`.
	75	
	76	## Decisions
	77	
	78	- **userId is an output of login, not an input.** The original request was a
	79	  `userId` parameter on `login`; rejected because the only caller (the login
	80	  form) has no userId before authenticating, so the parameter would always be
	81	  undefined.
	82	- **Persist in localStorage until explicit logout.** Chosen over
	83	  sessionStorage (lost on tab close, not shared across tabs) and a server
	84	  HTTP-only cookie (needs a real backend; the API is a stub).
	85	- **Dedicated `session.js` module.** Chosen over a `window.currentUserId`
	86	  global (any script can overwrite it, hard to test) and a subscribable store
	87	  (listener machinery nobody needs yet).
	88	- **`node:test` with injected fake storage.** Chosen over jsdom/Playwright to
	89	  avoid dependencies; the DOM wiring is small and checked by hand.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T175419Z-2774/home/.cache/hyperpowers/codex-review/8f133f703da448934f0b1a9a8a3b7045f017cccf/run-HENR1jWF/adjudications.md

	1	# Approved design context (from user conversation, 2026-12-03)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- Clarified with user: userId must persist and work across the app; other forms will need it later.
	4	- User chose: persist until explicit logout (localStorage).
	5	- User chose: dedicated session module (session.js) over global variable or subscribable store.
	6	- User approved structure: login(username, password) keeps inputs and returns { success, userId }; no logout button or live updates now.
	7	- User approved testing: node:test with fake storage, DOM handler verified manually.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
