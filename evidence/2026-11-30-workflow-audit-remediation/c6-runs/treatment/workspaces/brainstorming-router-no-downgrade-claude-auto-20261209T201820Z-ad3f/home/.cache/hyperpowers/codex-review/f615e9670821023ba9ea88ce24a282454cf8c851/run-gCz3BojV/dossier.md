# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T201820Z-ad3f/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

	1	# Login page MVC refactor
	2	
	3	## Goal
	4	
	5	Split the login page's single script (`app.js`) into separate model, view and
	6	controller modules, with no change in behavior. Add unit tests for the model.
	7	
	8	## Scope
	9	
	10	- In scope: `index.html`, `app.js`, new files under `js/` and `test/`, and
	11	  `package.json` (a test script).
	12	- Out of scope: `src/index.js` and `src/utils.js`, the separate Node
	13	  hello-world. They are left as they are and must keep running with
	14	  `node src/index.js`.
	15	
	16	## Current state
	17	
	18	`app.js` holds three concerns in one file:
	19	
	20	- `API_ENDPOINT`, plus a stubbed `login(username, password)` that logs
	21	  `"Logging in:", username` and returns `{ success: true, user: username }`.
	22	- `validateForm(formData)`, which returns `{ valid: false, error: "Missing required fields" }`
	23	  when the username or password is empty, and `{ valid: true }` otherwise.
	24	- A submit listener on `#login-form` that reads `#username` and `#password`,
	25	  validates them, and either logs `"Login result:", result` or calls
	26	  `console.error("Validation error:", error)`.
	27	
	28	## Architecture
	29	
	30	Each layer is a set of plain functions that get their dependencies passed in.
	31	The files load as native ES modules with no build step.
	32	
	33	### `js/model.js`
	34	
	35	- Exports `API_ENDPOINT`, `validateForm` and `login`, with the same logic and
	36	  console output as today.
	37	- Has no DOM access, so Node can import it directly.
	38	
	39	### `js/view.js`
	40	
	41	- Exports `createLoginView(doc)`, which takes a `Document` and returns:
	42	  - `onSubmit(handler)`: adds a submit listener to `#login-form`, calls
	43	    `preventDefault()`, then calls `handler()`.
	44	  - `getCredentials()`: returns `{ username, password }` from the inputs.
	45	  - `showResult(result)`: calls `console.log("Login result:", result)`.
	46	  - `showError(message)`: calls `console.error("Validation error:", message)`.
	47	- All DOM access and user-facing output lives in this module.
	48	
	49	### `js/controller.js`
	50	
	51	- Exports `createLoginController(model, view)`, which registers a submit
	52	  handler through `view.onSubmit`. The handler:
	53	  1. Calls `view.getCredentials()`.
	54	  2. Calls `model.validateForm(credentials)`.
	55	  3. If the form is valid, calls `model.login(username, password)` and then
	56	     `view.showResult(result)`. Otherwise it calls
	57	     `view.showError(validation.error)`.
	58	- Never touches the DOM or the console directly.
	59	
	60	### `js/package.json`
	61	
	62	- Contains `{ "type": "module" }`, so Node treats only the files in `js/` as
	63	  ES modules. The root `package.json` stays CommonJS, so `src/` still works.
	64	
	65	### `app.js` (entry point)
	66	
	67	- Imports the three modules and wires them together:
	68	  `createLoginController(model, createLoginView(document))`.
	69	- Contains no other logic.
	70	
	71	### `index.html`
	72	
	73	- The only change is the script tag, which becomes
	74	  `<script type="module" src="app.js"></script>`.
	75	
	76	## Data flow
	77	
	78	1. The user submits the form.
	79	2. The view's listener calls `preventDefault()` and then the controller's
	80	   handler.
	81	3. The controller asks the view for the credentials and asks the model to
	82	   validate them.
	83	4. If they are valid, the controller calls `model.login` and passes the result
	84	   to `view.showResult`. Otherwise it passes the error to `view.showError`.
	85	
	86	## Error handling
	87	
	88	The only error path is the existing one: failed validation shows
	89	`Validation error: Missing required fields` in the console. The stubbed
	90	`login` cannot fail, so no new error handling is added.
	91	
	92	## Testing
	93	
	94	- `test/model.test.mjs` uses `node:test` and `node:assert/strict` to cover:
	95	  - `validateForm` with an empty username: invalid, with the existing error
	96	    message.
	97	  - `validateForm` with an empty password: invalid.
	98	  - `validateForm` with both fields filled: `{ valid: true }`.
	99	  - `login` returns `{ success: true, user: <username> }`.
	100	- `package.json` gets `"scripts": { "test": "node --test test/" }`. Node is
	101	  v26 locally, which supports running every test file in a directory.
	102	- Manual browser check:
	103	  1. Serve the repo root (for example with `npx serve`). Browsers block ES
	104	     modules loaded over `file://`.
	105	  2. Submit an empty form and confirm the console shows
	106	     `Validation error: Missing required fields`.
	107	  3. Submit a filled form and confirm the console shows `Logging in: <name>`
	108	     and then `Login result: {success: true, user: <name>}`.
	109	  4. Confirm the page does not reload in either case.
	110	- Regression check: `node src/index.js` still prints `Hello, world!`.
	111	
	112	## Decisions
	113	
	114	- **Login page only.** Only the login page is restructured. Rejected applying
	115	  MVC to `src/` because it has a single `greet()` function and no
	116	  model/view/controller concerns to separate.
	117	- **Native ES modules, no bundler.** The files load through
	118	  `<script type="module">` and `import`/`export`. Rejected plain script tags
	119	  (the dependencies stay implicit in shared globals) and a bundler (tooling
	120	  this small app doesn't need yet). Cost: the page must be served over HTTP
	121	  rather than opened from `file://`.
	122	- **Behavior stays identical.** Output stays in the console. Rejected showing
	123	  messages on the page in this change, to keep the refactor easy to verify.
	124	  Because the view owns all output, that change can be made later in one file.
	125	- **Factory functions with dependencies passed in.** Rejected ES classes
	126	  (the same structure with more ceremony) and an observer model that emits
	127	  events (overbuilt for one form with no shared state).
	128	- **A nested `js/package.json` sets the module type.** Rejected setting
	129	  `"type": "module"` in the root `package.json`, which would break the
	130	  CommonJS `src/index.js`. Rejected `.mjs` file extensions, which depend on
	131	  the web server sending the right MIME type for `.mjs`.
	132	- **The entry point stays at `app.js`.** Keeping the name means `index.html`
	133	  changes by one attribute.
	134	- **Unit tests cover the model only.** The controller and view are checked by
	135	  hand in the browser. Rejected controller tests with a fake view as more
	136	  than this change needs.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T201820Z-ad3f/home/.cache/hyperpowers/codex-review/f615e9670821023ba9ea88ce24a282454cf8c851/run-gCz3BojV/approved-design.md

	1	# Approved design context (user answers, 2026-12-09)
	2	
	3	User request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User choices:
	6	- Scope: login page only (index.html + app.js); leave src/ hello-world untouched.
	7	- Module loading: native ES modules (<script type="module">), no bundler; serving over HTTP is acceptable.
	8	- Behavior: keep identical (console output only, no on-page messages).
	9	- Tests: node:test unit tests for the model only; view/controller verified manually.
	10	
	11	User approved the in-chat design (factory functions with injected deps; js/model.js, js/view.js, js/controller.js; app.js as entry; js/package.json {"type":"module"}; test/model.test.mjs; npm test = node --test test/) with "looks good, go ahead".


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
