# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T201805Z-7053/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md

	1	# Login page MVC refactor: design
	2	
	3	## Goal
	4	
	5	Split the login page's single script (`app.js`) into separate model, view, and
	6	controller modules. The observable behavior stays exactly as it is today.
	7	
	8	## Scope
	9	
	10	In scope: `app.js`, `index.html`, the root `package.json` (test script only),
	11	and new files under `js/` and `test/`.
	12	
	13	Out of scope: `src/index.js` and `src/utils.js`, a separate CommonJS Node
	14	program that stays as it is. Also out of scope: showing messages in the page,
	15	a real network call to `API_ENDPOINT`, and any build step.
	16	
	17	## Current behavior (to preserve)
	18	
	19	- Submitting the form calls `preventDefault`, so the page does not reload.
	20	- If username or password is empty, it logs
	21	  `console.error("Validation error:", "Missing required fields")`.
	22	- Otherwise it logs `console.log("Logging in:", username)` and then
	23	  `console.log("Login result:", { success: true, user: username })`.
	24	
	25	## File layout
	26	
	27	```
	28	index.html            <script type="module" src="js/main.js">
	29	js/package.json       {"type": "module"}
	30	js/model.js
	31	js/view.js
	32	js/controller.js
	33	js/main.js
	34	test/package.json     {"type": "module"}
	35	test/model.test.js
	36	test/controller.test.js
	37	app.js                deleted
	38	```
	39	
	40	## Components
	41	
	42	### `js/model.js`
	43	
	44	Exports `API_ENDPOINT`, `validateForm(formData)`, and `login(username, password)`.
	45	Both functions are copied from `app.js` without changes, including the
	46	`console.log("Logging in:", username)` in `login`. The model never touches the DOM.
	47	
	48	- `validateForm({username, password})` returns `{ valid: true }` or
	49	  `{ valid: false, error: "Missing required fields" }` (any falsy field fails).
	50	- `login(username, password)` returns `{ success: true, user: username }`.
	51	
	52	### `js/view.js`
	53	
	54	Exports `class LoginView`. The constructor takes `doc = document` and looks up
	55	`#login-form`, `#username`, and `#password`. This is the only module that
	56	touches the DOM.
	57	
	58	- `onSubmit(handler)`: adds a submit listener that calls `preventDefault()` and
	59	  then `handler({ username, password })` with the current input values.
	60	- `showResult(result)`: `console.log("Login result:", result)`.
	61	- `showError(message)`: `console.error("Validation error:", message)`.
	62	
	63	### `js/controller.js`
	64	
	65	Exports `class LoginController`. The constructor takes `(model, view)` and
	66	calls `view.onSubmit(...)`. On each submission:
	67	
	68	1. `model.validateForm({ username, password })`
	69	2. If valid: `view.showResult(model.login(username, password))`
	70	3. If invalid: `view.showError(validation.error)`; `login` is not called.
	71	
	72	The controller never touches the DOM or `document`.
	73	
	74	### `js/main.js`
	75	
	76	Imports the three modules and runs `new LoginController(model, new LoginView())`.
	77	Here `model` is the namespace import of `model.js`.
	78	
	79	## Data flow
	80	
	81	Submit event → view reads the inputs → controller handler → model validates →
	82	model logs in → view shows the result or the error.
	83	
	84	## Error handling
	85	
	86	No new failure paths. If `#login-form` is missing, the `LoginView` constructor
	87	throws, just as `app.js` throws today.
	88	
	89	## Testing
	90	
	91	The test runner is Node's built-in `node:test` with `node:assert`, with no
	92	dependencies. The root `package.json` gets `"scripts": { "test": "node --test" }`.
	93	A `test/package.json` with `"type": "module"` makes the tests ES modules so
	94	they can import from `js/`.
	95	
	96	- `test/model.test.js`: `validateForm` with a missing username, a missing
	97	  password, empty strings, and both present. `login` returns
	98	  `{ success: true, user }`.
	99	- `test/controller.test.js`: a fake view records its `showResult` and
	100	  `showError` calls and gives the test the submit handler. With the real
	101	  model, a valid submit calls `showResult` with the login result and never
	102	  `showError`. An invalid submit calls `showError("Missing required fields")`
	103	  and never calls `login` (checked with a spy model wrapping the real one).
	104	  Console output is stubbed.
	105	
	106	Manual check: run `npx serve .` and open the page. The console output must match
	107	"Current behavior" above, and the page must not reload.
	108	
	109	Regression check: `node src/index.js` still prints `Hello, world!`.
	110	
	111	## Decisions
	112	
	113	- **ES modules, no bundler.** Chosen because the browser supports them natively
	114	  and Node can import them for tests. Rejected: plain scripts sharing a global
	115	  namespace (fragile load order, awkward to test), and a bundler (adds a build
	116	  step and a dependency the project doesn't have). Cost: the page has to be
	117	  served over HTTP, because `file://` blocks module scripts.
	118	- **ES modules only in `js/`.** A nested `js/package.json` with
	119	  `"type": "module"` keeps the root on CommonJS, so `src/index.js` still works.
	120	  Rejected: `"type": "module"` at the root, which breaks `src/index.js`'s `require`.
	121	- **The view is passed into the controller.** The controller receives `(model, view)`
	122	  and never queries the DOM, so it can be tested with a fake view. Rejected:
	123	  a controller that reads the DOM itself (needs a browser to test), and an event
	124	  bus (too much machinery for one form).
	125	- **Console output stays as it is.** The view's `showResult` and `showError`
	126	  keep the current console output. Showing messages in the page is a separate
	127	  behavior change.
	128	- **`node:test` without jsdom.** No dependencies. The real DOM view is checked
	129	  by hand in the browser. Rejected: jsdom (adds a dependency, and its tests are
	130	  brittle for a three-method view).


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T201805Z-7053/home/.cache/hyperpowers/codex-review/ca5df5df5d6388c6eda8363ff2abb04b4ba3ab1e/run-vv1ZYMY3/approved-design.md

	1	# Approved design context (from conversation with the user)
	2	
	3	User request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User decisions:
	6	- Module loading: ES modules via <script type="module">, no bundler (user chose the recommended option; accepts serving over HTTP instead of file://).
	7	- Tests: Node's built-in node:test, no dependencies; real DOM view checked manually in the browser.
	8	- User approved the structure section (js/ folder with nested package.json type=module, model/view/controller/main, app.js deleted, console output unchanged, src/index.js untouched).
	9	- User approved the testing/verification section.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
