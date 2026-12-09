# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T194720Z-9f10/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-userid-session-design.md

	1	# Keep the logged-in userId across the app
	2	
	3	## Goal
	4	
	5	After a successful login, record who logged in (their userId) so it persists
	6	until logout and can be read by any form in the app, including forms that do
	7	not exist yet.
	8	
	9	## Current state
	10	
	11	- `app.js` is a single classic `<script>` loaded by `index.html`.
	12	- `login(username, password)` is a stub that logs the username and returns
	13	  `{ success: true, user: username }`. Its only caller is the login form's
	14	  submit handler.
	15	- `package.json` has no `"type"` field; `src/index.js` and `src/utils.js` are
	16	  CommonJS Node code unrelated to the web page.
	17	- There is no test setup.
	18	
	19	## Design
	20	
	21	### `session.mjs` (new, repo root beside `app.js`)
	22	
	23	- `createSession(storage)` returns an object with:
	24	  - `getUserId()`: the stored string, or `null` if nothing is stored or
	25	    storage throws.
	26	  - `setUserId(id)`: stores `id` under the key `"userId"`.
	27	  - `clearUserId()`: removes the `"userId"` key.
	28	- `storage` is any object with `getItem`, `setItem` and `removeItem`
	29	  (the Web Storage interface).
	30	- Named export `session`: an instance backed by `globalThis.localStorage`.
	31	  When `globalThis.localStorage` is undefined (for example under Node), the
	32	  instance is still created, and its calls behave like failing storage
	33	  (see Error handling). Importing the module never throws.
	34	
	35	### `app.js` changes
	36	
	37	- Loaded as an ES module; imports `{ session }` from `./session.mjs`.
	38	- `login(username, password)` keeps its signature and returns
	39	  `{ success: true, user: username, userId: "stub-" + username }`. A comment
	40	  marks the userId as a placeholder until the real API supplies one.
	41	- The submit handler calls `session.setUserId(result.userId)` when
	42	  `result.success` is true.
	43	
	44	### `index.html` change
	45	
	46	- `<script src="app.js">` becomes `<script type="module" src="app.js">`.
	47	
	48	### Error handling
	49	
	50	Web Storage can throw (private browsing, quota exceeded, storage disabled).
	51	Each session method catches the error and logs a `console.warn`.
	52	`getUserId()` then returns `null`, and `setUserId`/`clearUserId` return
	53	normally. A storage failure never prevents login from completing.
	54	
	55	### Testing
	56	
	57	- `tests/session.test.mjs` uses Node's built-in `node:test` and
	58	  `node:assert`, with an in-memory fake storage object.
	59	- Cases: set then get returns the id; get with nothing stored returns
	60	  `null`; clear then get returns `null`; a storage whose methods throw makes
	61	  `getUserId()` return `null` and makes `setUserId`/`clearUserId` not throw;
	62	  importing the module under Node (no `localStorage`) does not throw.
	63	- `package.json` gains `"scripts": { "test": "node --test tests/" }`.
	64	- `app.js` is not unit-tested: it touches the DOM when it loads, and its only
	65	  change is a stub return value plus one call to the tested module.
	66	
	67	## Decisions
	68	
	69	- **`localStorage`, cleared by explicit logout.** Chosen so the user stays
	70	  logged in across reloads and browser restarts. Rejected `sessionStorage`
	71	  (forces re-login per tab) and a server-side session (the repo has no
	72	  server; login is a stub).
	73	- **ES module for sharing.** Chosen so each form imports what it uses and
	74	  dependencies stay visible. Rejected a `window.session` global (relies on
	75	  script order and hidden state).
	76	- **`.mjs` extension.** Chosen so the browser and `node:test` load the same
	77	  file without setting `"type": "module"` in `package.json`, which would
	78	  break the CommonJS code in `src/`.
	79	- **userId returned from `login()`, not passed into it.** Nothing on the page
	80	  knows the userId before login; the server would supply it. Rejected adding
	81	  a `userId` parameter, which would need a source the form does not have.
	82	- **`clearUserId()` but no logout UI.** Nothing triggers logout yet; the
	83	  button comes when there is somewhere to put it.
	84	- **Storage failures never block login.** Tracking is secondary to letting
	85	  the user in.
	86	- **Tracking only, not authorization.** The stored userId can be edited by
	87	  anyone with access to the browser, so no code may use it to decide what a
	88	  user is allowed to do.
	89	
	90	## Constraints
	91	
	92	- No new dependencies.
	93	- The page must be served over HTTP (for example `npx serve`); browsers block
	94	  ES modules loaded from `file://`.
	95	- Assumption: the static server used in development serves `.mjs` with a
	96	  JavaScript MIME type, validate via loading the page and checking the
	97	  browser console for a module MIME-type error.
	98	
	99	## Out of scope
	100	
	101	- A real login API call.
	102	- Logout UI.
	103	- Sending login events to any server.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T194720Z-9f10/home/.cache/hyperpowers/codex-review/9b55a4b768e67e852f16d2a3f59c06387d20fece/run-giQAMbfK/approved-design.md

	1	# Approved design context (from the user conversation)
	2	
	3	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	- User chose: userId is RETURNED from login() (server-supplied; stub value for now), not passed in as a parameter.
	5	- User said tracking "should persist, and it should work across the app. Other forms will need it later."
	6	- User chose: lifetime until logout (localStorage, cleared by explicit call).
	7	- User chose: share via ES module (session module imported by forms).
	8	- User chose: add node:test with no dependencies for unit tests of the session module.
	9	- User approved the in-chat design summarized in the spec, including: no logout UI yet; storage failures never block login; userId is for tracking only, not authorization; page must be served over HTTP.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
