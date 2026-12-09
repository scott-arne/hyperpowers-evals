# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T211020Z-ad61/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-design.md

	1	# Login page MVC refactor: design
	2	
	3	## Goal
	4	
	5	Split the browser login page's single `app.js` into separate model, view and
	6	controller modules. This is a pure refactor: what the user sees and what reaches
	7	the console stay exactly as they are today.
	8	
	9	## Scope
	10	
	11	- In scope: `index.html`, `app.js`, new `js/` modules, new tests, a test script
	12	  in `package.json`, and a short README note.
	13	- Out of scope: the Node `src/` greet script (`src/index.js`, `src/utils.js`).
	14	  It has no UI and stays unchanged and CommonJS.
	15	- Out of scope: showing messages on the page and making real network calls.
	16	
	17	## Current behavior (must be preserved)
	18	
	19	On form submit, with `preventDefault`:
	20	
	21	1. Read `#username` and `#password` values.
	22	2. If either is empty (falsy), log `console.error("Validation error:", "Missing required fields")`.
	23	3. Otherwise, log `console.log("Logging in:", username)`, then
	24	   `console.log("Login result:", { success: true, user: username })`.
	25	
	26	## Architecture
	27	
	28	All modules are ES modules under `js/`. `js/package.json` contains only
	29	`{"type": "module"}`, so Node treats these files as ESM without changing the
	30	root package type.
	31	
	32	### `js/model.js` (domain logic, no DOM)
	33	
	34	- `export const API_ENDPOINT = "https://api.example.com/login"`
	35	- `export function validateCredentials({ username, password })` returns
	36	  `{ valid: false, error: "Missing required fields" }` when either field is
	37	  falsy, otherwise `{ valid: true }`.
	38	- `export function login(username, password)` logs `"Logging in:", username`
	39	  and returns `{ success: true, user: username }`. It is still a stub, and
	40	  `API_ENDPOINT` is not called.
	41	
	42	### `js/view.js` (the only module that touches the DOM)
	43	
	44	`export function createLoginView(doc)` looks up `#login-form`, `#username` and
	45	`#password` in `doc` and returns:
	46	
	47	- `getCredentials()` returns `{ username, password }` from the input values.
	48	- `onSubmit(handler)` adds a submit listener that calls `event.preventDefault()`
	49	  and then `handler()`.
	50	- `showLoginResult(result)` calls `console.log("Login result:", result)`.
	51	- `showValidationError(message)` calls `console.error("Validation error:", message)`.
	52	
	53	The module does not touch `document` when it is imported; it only uses the
	54	`doc` passed in.
	55	
	56	### `js/controller.js` (orchestration)
	57	
	58	`export function createLoginController({ model, view })` registers a submit
	59	handler through `view.onSubmit`. The handler:
	60	
	61	1. Calls `view.getCredentials()`.
	62	2. Calls `model.validateCredentials(credentials)`.
	63	3. If valid, calls `model.login(username, password)` and then
	64	   `view.showLoginResult(result)`. If invalid, calls
	65	   `view.showValidationError(validation.error)`.
	66	
	67	`model` is the namespace object from `import * as model from "./model.js"`.
	68	
	69	### `js/main.js` (entry point)
	70	
	71	Imports the three modules, calls `createLoginView(document)`, and passes the
	72	model and view to `createLoginController`.
	73	
	74	### `index.html`
	75	
	76	Replace `<script src="app.js"></script>` with
	77	`<script type="module" src="js/main.js"></script>`. Delete `app.js`.
	78	
	79	## Data flow
	80	
	81	DOM submit event, then view (`preventDefault`, then handler), then controller,
	82	then model (`validateCredentials`, then `login`), then controller, then view
	83	(`show*`), which writes to the console.
	84	
	85	## Error handling
	86	
	87	The only failure path is a validation failure, which is reported through
	88	`view.showValidationError`. The login stub cannot fail, and no new error
	89	handling is added.
	90	
	91	## Testing
	92	
	93	- Runner: Node's built-in test runner. The root `package.json` gains
	94	  `"scripts": { "test": "node --test test/" }`. No dependencies are added.
	95	- Test files use the `.test.mjs` extension so they are ESM regardless of the
	96	  root package type.
	97	- `test/model.test.mjs`:
	98	  - `validateCredentials` returns invalid for a missing username, a missing
	99	    password, and both missing.
	100	  - `validateCredentials` returns `{ valid: true }` when both fields are present.
	101	  - `login` returns `{ success: true, user: <username> }`.
	102	- `test/controller.test.mjs` uses a fake view that records calls and exposes
	103	  the registered handler:
	104	  - Valid credentials lead to exactly one `showLoginResult` call with
	105	    `{ success: true, user }` and no `showValidationError` call.
	106	  - Invalid credentials lead to exactly one `showValidationError` call with
	107	    `"Missing required fields"` and no `showLoginResult` call.
	108	- The real DOM view is checked by hand: serve the repo root (`npx serve`),
	109	  submit the form both empty and filled in, and compare the console output
	110	  with the "Current behavior" section above.
	111	
	112	## Documentation
	113	
	114	Add a short "Run and test" section to `README.md` covering how to serve the
	115	page (ES modules do not load over `file://`) and how to run `npm test`.
	116	
	117	## Decisions
	118	
	119	- **Factory functions with injected dependencies.** Chosen over classes,
	120	  which only add `this` and `new` at this size, and over an observable model,
	121	  which needs shared state that this page does not have. Injection lets a test
	122	  run the controller against a fake view.
	123	- **ES modules.** Chosen over plain script tags, which share globals and are
	124	  awkward to test in Node. The cost is that the page must be served over HTTP
	125	  instead of opened from disk.
	126	- **Nested `js/package.json` with `"type": "module"`.** Chosen over setting
	127	  `"type": "module"` in the root, which would break the CommonJS `src/` script,
	128	  and over `.mjs` source files, which would mean unusual names for browser
	129	  files.
	130	- **Console output stays in the view.** Chosen over rendering messages into
	131	  the DOM, to keep the refactor free of behavior changes. Showing messages on
	132	  the page later only changes `js/view.js`.
	133	- **`src/` left untouched.** It has no view to separate out, so folding it in
	134	  would be churn with no benefit.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T211020Z-ad61/home/.cache/hyperpowers/codex-review/6e06164763cdda8d5717d77b31b6f9923e21f9fe/run-nR0k4hEu/approved-design.md

	1	# Approved design context (user decisions, 2026-12-09)
	2	
	3	Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User answers:
	6	- Scope: login page only (index.html + app.js); src/ greet script untouched.
	7	- Module format: ES modules (page must be served over HTTP).
	8	- Behavior: keep identical — console output only, no on-page messages.
	9	- Tests: Node built-in test runner, no dependencies.
	10	- Approach approved: factory functions with injected dependencies; design as presented (js/model.js, js/view.js, js/controller.js, js/main.js, nested js/package.json type=module, .test.mjs tests, README note).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
