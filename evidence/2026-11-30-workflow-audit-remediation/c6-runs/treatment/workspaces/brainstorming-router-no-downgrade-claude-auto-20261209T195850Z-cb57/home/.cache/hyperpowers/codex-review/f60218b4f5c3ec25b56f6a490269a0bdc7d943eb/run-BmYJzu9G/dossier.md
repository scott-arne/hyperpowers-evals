# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T195850Z-cb57/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

	1	# MVC Refactor of the Login App — Design
	2	
	3	## Goal
	4	
	5	Split the browser login app (currently all in `app.js`) into separate model,
	6	view and controller modules, with no change in user-visible behaviour, and add
	7	unit tests that prove the behaviour is preserved.
	8	
	9	## Scope
	10	
	11	- In scope: `app.js`, `index.html`, `package.json`, new files under `src/app/`
	12	  and `test/`.
	13	- Out of scope: the Node greeting script (`src/index.js`, `src/utils.js`),
	14	  which stays untouched. No on-page messages, no bundler, no new dependencies.
	15	
	16	## Current behaviour (must be preserved)
	17	
	18	On form submit, the default submission is prevented and the username and
	19	password inputs are read.
	20	
	21	- If either field is empty: `console.error("Validation error:", "Missing required fields")`.
	22	- Otherwise: `console.log("Logging in:", username)`, then
	23	  `console.log("Login result:", { success: true, user: username })`.
	24	
	25	Nothing is rendered to the page.
	26	
	27	## Architecture
	28	
	29	Native ES modules loaded by the browser with `<script type="module">`; Node
	30	imports the same files for tests. Files use the `.mjs` extension so that
	31	`package.json` does not need `"type": "module"` (which would break the
	32	CommonJS `src/index.js`).
	33	
	34	### `src/app/model.mjs`
	35	
	36	Pure data rules, with no DOM and no console.
	37	
	38	- `export const API_ENDPOINT = "https://api.example.com/login"`
	39	- `export function validateForm({ username, password })` returns
	40	  `{ valid: true }` or `{ valid: false, error: "Missing required fields" }`
	41	  when either value is falsy. The logic is unchanged.
	42	- `export function login(username, password)` returns
	43	  `{ success: true, user: username }`. It is still a stub with no network call.
	44	
	45	### `src/app/view.mjs`
	46	
	47	`export function createLoginView(doc = document)` returns:
	48	
	49	- `bindSubmit(handler)`: adds a `submit` listener to `#login-form`, which calls
	50	  `preventDefault()`, reads `#username` and `#password` values, and calls
	51	  `handler({ username, password })`.
	52	- `logAttempt(username)`: `console.log("Logging in:", username)`
	53	- `showResult(result)`: `console.log("Login result:", result)`
	54	- `showError(message)`: `console.error("Validation error:", message)`
	55	
	56	### `src/app/controller.mjs`
	57	
	58	`export function createLoginController(model, view)` calls
	59	`view.bindSubmit(handleSubmit)` and returns `{ handleSubmit }` so tests can
	60	call it directly. `handleSubmit({ username, password })` does the following:
	61	
	62	1. Calls `model.validateForm({ username, password })`.
	63	2. If the form is invalid: `view.showError(validation.error)`, and stops.
	64	3. If it is valid: `view.logAttempt(username)`, then
	65	   `result = model.login(username, password)`, then `view.showResult(result)`.
	66	
	67	### `src/app/main.mjs`
	68	
	69	The entry point: imports the model as a namespace, then calls
	70	`createLoginController(model, createLoginView(document))`.
	71	
	72	### Other changes
	73	
	74	- `index.html`: replace `<script src="app.js">` with
	75	  `<script type="module" src="src/app/main.mjs"></script>`.
	76	- Delete the root `app.js`.
	77	- `package.json`: add `"scripts": { "test": "node --test" }`.
	78	
	79	## Data flow
	80	
	81	submit event → view reads the inputs → `controller.handleSubmit` →
	82	`model.validateForm` → either `view.showError`, or `view.logAttempt`, then
	83	`model.login`, then `view.showResult`.
	84	
	85	## Error handling
	86	
	87	No new error paths. Validation failure is the only failure case, and it is
	88	reported exactly as before.
	89	
	90	## Testing
	91	
	92	Use Node's built-in `node:test` and `node:assert`, run with `npm test`.
	93	
	94	- `test/model.test.mjs`: `validateForm` with both fields, a missing username,
	95	  a missing password and both empty; `login` return value;
	96	  `API_ENDPOINT` value.
	97	- `test/controller.test.mjs`: a fake view records calls in order.
	98	  - Valid input: calls are `bindSubmit`, `logAttempt(username)`,
	99	    `showResult({ success: true, user })`, in that order, and `showError` is
	100	    never called.
	101	  - Invalid input: `showError("Missing required fields")` is called; a spy
	102	    on the model shows `login` is not called.
	103	- The view is not unit-tested, because Node has no DOM and jsdom is not worth
	104	  adding. Manual check: serve the repo root over http (e.g.
	105	  `python3 -m http.server`), open `index.html`, submit an empty form and a
	106	  filled form, and confirm the console output matches "Current behaviour".
	107	
	108	Assumption: the app is always served over http(s), never opened via
	109	`file://`, validate via asking the user (module scripts do not load from
	110	`file://`).
	111	
	112	## Decisions
	113	
	114	- **Classic MVC with callback binding.** Chosen: the view exposes
	115	  `bindSubmit` and the controller wires model to view. Rejected: an observable
	116	  model with events (extra machinery for one form and no lasting state) and
	117	  plain function modules (the controller logic stays tied to the DOM and can't
	118	  be tested).
	119	- **Native ES modules, no bundler.** Chosen: `<script type="module">`.
	120	  Rejected: plain scripts with globals (no real boundaries, hard to test) and
	121	  a bundler (tooling the app doesn't need). Cost: the app must be served over
	122	  http.
	123	- **`.mjs` extension instead of `"type": "module"`.** Chosen so the CommonJS
	124	  `src/index.js` keeps working without changes.
	125	- **Console output moves out of the model.** The "Logging in:" log moves from
	126	  `login()` to `view.logAttempt`, so the model has no I/O. The output and its
	127	  order are unchanged.
	128	- **Behaviour-neutral refactor.** On-page messages were rejected for this
	129	  change, to keep the diff reviewable.
	130	- **Delete `app.js`.** Rejected keeping it as a compatibility shim, because
	131	  nothing else references it.
	132	- **Tests with `node:test`.** Chosen for zero dependencies. The view is
	133	  covered by a manual check rather than jsdom.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T195850Z-cb57/home/.cache/hyperpowers/codex-review/f60218b4f5c3ec25b56f6a490269a0bdc7d943eb/run-BmYJzu9G/approved-design.md

	1	# Approved design context
	2	
	3	Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User answers (all approved by the user):
	6	- Scope: login app only (index.html + app.js); the Node greeting script in src/index.js and src/utils.js stays untouched.
	7	- Modules: native ES modules via <script type="module">, no bundler.
	8	- Behaviour: keep user-visible behaviour identical (console output only, nothing rendered on the page).
	9	- Tests: add node:test unit tests for model and controller.
	10	
	11	The user approved the in-chat design (classic MVC with callback binding, .mjs files under src/app/, app.js deleted, "test": "node --test" script) with "looks good, go ahead".


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
