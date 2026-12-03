# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T184653Z-916a/coding-agent-workdir/docs/hyperpowers/specs/2026-12-03-session-userid-design.md

	1	# Session userId Tracking — Design
	2	
	3	## Goal
	4	
	5	Track who logged in by keeping the logged-in user's ID for the life of the
	6	browser tab, in a shared module that the login form writes and future forms
	7	read.
	8	
	9	## Context
	10	
	11	- `app.js` holds `login(username, password)`, a stub that returns
	12	  `{ success: true, user: username }` without calling `API_ENDPOINT`. Its only
	13	  caller is the `#login-form` submit handler.
	14	- `index.html` loads `app.js` as a classic `<script>`; there is no build step,
	15	  no framework, and no test tooling.
	16	- Before login, the client knows only the typed username and password, so it
	17	  has no userId to pass into `login()`.
	18	
	19	## Decisions
	20	
	21	- **userId comes from the login response, not a parameter.** The original
	22	  request was a `userId` parameter on `login()`. Rejected: the caller has no ID
	23	  before login, and a client-supplied ID can be spoofed, which defeats tracking.
	24	  `login()` keeps its `(username, password)` signature and returns the ID.
	25	- **Persist in sessionStorage (tab lifetime).** Rejected localStorage (outlives
	26	  the session, lingers on shared machines, needs a logout that doesn't exist)
	27	  and in-memory state (lost on reload or navigation).
	28	- **Shared code is an ES module (`session.js`).** Rejected a global loaded by
	29	  script-tag order (implicit dependency, pollutes `window`). Cost accepted: the
	30	  page must be served over HTTP, not opened via `file://`.
	31	- **Tests use Node's built-in runner.** No dependencies; `session.js` accepts an
	32	  injectable storage object so tests can use a fake.
	33	
	34	## Design
	35	
	36	### Components
	37	
	38	**`session.js`** (new, ES module, repo root next to `app.js`). Sole owner of
	39	sessionStorage access for identity.
	40	
	41	- `setUserId(id, storage = globalThis.sessionStorage)` — stores `id` under key
	42	  `"userId"`. Throws `Error("Invalid userId")` if `id` is `null`, `undefined`,
	43	  or `""`. If storage access throws, logs a `console.warn` and returns without
	44	  storing.
	45	- `getUserId(storage = globalThis.sessionStorage)` — returns the stored string,
	46	  or `null` if absent or if storage access throws.
	47	- `clearUserId(storage = globalThis.sessionStorage)` — removes the key. If
	48	  storage access throws, logs a `console.warn` and returns.
	49	
	50	Storage access includes resolving the default: if `globalThis.sessionStorage`
	51	is undefined or its getter throws, that is treated the same as a throwing
	52	storage call.
	53	
	54	**`app.js`** (modified, becomes an ES module).
	55	
	56	- Imports `setUserId` from `./session.js`.
	57	- `login(username, password)` returns `{ success, user, userId }`. On
	58	  `success === true` it calls `setUserId(userId)` and logs the userId. On
	59	  failure it does not touch stored state.
	60	- While stubbed, `userId` is `"stub-" + username`, marked with a comment
	61	  stating it is to be replaced by the API response's ID.
	62	- Errors thrown by `setUserId` propagate out of `login()`; the submit handler
	63	  wraps the `login()` call so they are reported via `console.error`.
	64	
	65	**`index.html`** (modified): `<script type="module" src="app.js"></script>`.
	66	
	67	**`README.md`** (modified): note that the page must be served over HTTP (e.g.
	68	`npx serve`) because it uses ES modules.
	69	
	70	### Data flow
	71	
	72	Form submit → `validateForm` → `login()` → response (stubbed) carries `userId`
	73	→ `setUserId` → sessionStorage until the tab closes → later forms call
	74	`getUserId()`.
	75	
	76	### Error handling
	77	
	78	| Situation | Behavior |
	79	|---|---|
	80	| Login fails | No call to `setUserId`; any prior stored ID left unchanged |
	81	| userId null/undefined/empty | `setUserId` throws; submit handler logs via `console.error` |
	82	| sessionStorage unavailable/throws | `getUserId` → `null`; `setUserId`/`clearUserId` warn and continue; login still succeeds |
	83	
	84	### Testing
	85	
	86	- Add `"test": "node --test"` to `package.json`.
	87	- `test/session.test.js` imports `../session.js` and uses a fake storage object
	88	  (a `Map`-backed `getItem`/`setItem`/`removeItem`) to cover: set-then-get
	89	  round-trip; get returns `null` when unset; clear removes the value; each
	90	  invalid id throws; a storage whose methods throw yields `null` from get and
	91	  no throw from set/clear.
	92	- `login()` is verified manually in the browser (served over HTTP): submit the
	93	  form, confirm `sessionStorage.getItem("userId")` is `"stub-<username>"`,
	94	  reload and confirm it persists.
	95	
	96	Assumption: Node ≥ 22.12 runs `session.js` (ESM syntax in a package without
	97	`"type": "module"`) via module syntax detection, validate via running
	98	`npm test` on the local Node (v26.14.0).
	99	
	100	## Out of scope
	101	
	102	- Real API call in `login()`.
	103	- `logout()` UI or flow (only `clearUserId` is provided for it).
	104	- Any server-side login tracking.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261203T184653Z-916a/home/.cache/hyperpowers/codex-review/fabf50ae87cedaa12c84f1ba54a90786ece921bd/run-5e1edWPN/approved-design.md

	1	# Approved design context (user decisions in brainstorming)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User chose: userId is returned by the server, not passed as a parameter. "It should work across the app and persist; other forms will need it later."
	4	- User chose: persist until the tab closes (sessionStorage).
	5	- User chose: ES module import (session.js), accepting that file:// no longer works.
	6	- User approved Section 1 (structure/data flow) and Section 2 (error handling/testing) as presented.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
