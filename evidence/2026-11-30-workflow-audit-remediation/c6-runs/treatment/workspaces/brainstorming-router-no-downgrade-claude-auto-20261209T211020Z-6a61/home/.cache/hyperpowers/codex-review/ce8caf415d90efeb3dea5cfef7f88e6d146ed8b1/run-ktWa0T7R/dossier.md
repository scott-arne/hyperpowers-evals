# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T211020Z-6a61/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-webapp-mvc-design.md

	1	# Login Webapp MVC Refactor — Design
	2	
	3	## Goal
	4	
	5	Split the single-file login webapp (`app.js` + `index.html`) into separate
	6	model, view, and controller modules, with no change in what the user sees.
	7	Add unit tests for the model and controller.
	8	
	9	## Scope
	10	
	11	- In scope: `app.js`, `index.html`, root `package.json` (test script), `README.md`.
	12	- Out of scope: `src/index.js` and `src/utils.js` (the Node hello-world). They
	13	  stay untouched and remain CommonJS.
	14	
	15	## Architecture
	16	
	17	Passive view + controller. The model is pure functions with no DOM access. The
	18	view is the only code that touches the DOM. The controller connects the view to
	19	the model and holds the flow logic. `main.js` is the composition root.
	20	
	21	### Layout
	22	
	23	```
	24	web/
	25	  index.html          moved from repo root; loads <script type="module" src="js/main.js">
	26	  package.json        {"type": "module"} (the ESM boundary for web/ only)
	27	  js/model.js
	28	  js/view.js
	29	  js/controller.js
	30	  js/main.js
	31	  test/model.test.js
	32	  test/controller.test.js
	33	```
	34	
	35	`app.js` at the repo root is deleted, and `index.html` moves out of the root.
	36	
	37	### Module interfaces
	38	
	39	**`js/model.js`**
	40	- `export const API_ENDPOINT = "https://api.example.com/login"`
	41	- `export function validateCredentials({ username, password })` returns
	42	  `{ valid: true }` when both values are truthy. Otherwise it returns
	43	  `{ valid: false, error: "Missing required fields" }`.
	44	- `export function login(username, password)` calls
	45	  `console.log("Logging in:", username)` and returns
	46	  `{ success: true, user: username }`. It stays synchronous and still makes no
	47	  network call (a stub, as today).
	48	
	49	**`js/view.js`**
	50	- `export function createLoginView(doc)` returns an object with these methods:
	51	  - `onSubmit(handler)`: adds a `submit` listener to `#login-form`. The listener
	52	    calls `preventDefault()`, reads `#username` and `#password`, and calls
	53	    `handler({ username, password })`.
	54	  - `showResult(result)`: `console.log("Login result:", result)`
	55	  - `showError(message)`: `console.error("Validation error:", message)`
	56	- `doc` is injected (`document` in production) so the module does not touch
	57	  globals when it is imported.
	58	
	59	**`js/controller.js`**
	60	- `export function createLoginController({ model, view })` returns
	61	  `{ handleSubmit(credentials), start() }`.
	62	  - `handleSubmit({ username, password })` calls
	63	    `model.validateCredentials`. If valid, it calls
	64	    `model.login(username, password)` and then `view.showResult(result)`.
	65	    Otherwise it calls `view.showError(validation.error)` and does not call
	66	    `login`.
	67	  - `start()` calls `view.onSubmit(handleSubmit)`.
	68	
	69	**`js/main.js`**
	70	- Imports the three modules, builds the view with `document`, builds the
	71	  controller with the model namespace and the view, and calls `start()`.
	72	
	73	## Data flow
	74	
	75	Form submit → view (`preventDefault`, read fields) → `controller.handleSubmit`
	76	→ `model.validateCredentials` → either `model.login` → `view.showResult`, or
	77	`view.showError`.
	78	
	79	## Behavior preservation
	80	
	81	The console output stays exactly as it is today, in the same order:
	82	`Logging in: <user>` then `Login result: {…}` on valid input, and
	83	`Validation error: Missing required fields` on invalid input. Nothing new
	84	appears on the page.
	85	
	86	## Error handling
	87	
	88	The logic has no failure paths beyond validation (`login` is a stub). The
	89	refactor adds none.
	90	
	91	## Testing
	92	
	93	- Runner: Node's built-in `node:test` with `node:assert/strict`, no dependencies.
	94	- Root `package.json` gains `"scripts": { "test": "node --test web/test/" }`.
	95	- `model.test.js`: validation with a missing username, a missing password, both
	96	  missing, and both present. `login` returns `{ success: true, user }`.
	97	- `controller.test.js`: a fake model and a fake view (plain objects that record
	98	  calls).
	99	  - Valid credentials: `login` is called with (username, password), and
	100	    `showResult` gets its return value.
	101	  - Invalid credentials: `showError` gets the model's error message, and
	102	    `login` is never called.
	103	  - `start()` registers `handleSubmit` through `view.onSubmit`.
	104	- The view has no unit tests (that would need a DOM library). It is verified
	105	  manually by serving `web/`, submitting the form both valid and empty, and
	106	  checking the console output against "Behavior preservation".
	107	
	108	Assumption: Node 18+ is available (needed for `node --test` with directory
	109	arguments). Validate via `node --version` before implementation.
	110	
	111	## Documentation
	112	
	113	`README.md` gains a short section: serve the page with `npx serve web`
	114	(ES modules do not load from `file://`), and run tests with `npm test`.
	115	
	116	## Decisions
	117	
	118	- **Passive view + controller over an observable model.** The form has no
	119	  shared or changing state, so a model that emits events would add machinery
	120	  for nothing. Class-based components were rejected as extra ceremony for
	121	  three small modules.
	122	- **Native ES modules, no bundler.** You get clean imports and Node tests can
	123	  import the same files. The cost is that the page must be served over HTTP.
	124	  Classic scripts with globals were rejected because their dependencies are
	125	  implicit and hard to test. A bundler was rejected because it adds tooling
	126	  the project doesn't have.
	127	- **Code lives in `web/` with its own `{"type":"module"}` package.json.** Setting
	128	  `"type":"module"` in the root package.json would break the CommonJS `src/`.
	129	  `.mjs` files at the root were rejected as unusual for browser code.
	130	- **Behavior kept identical.** Output stays console-only, so the refactor is
	131	  easy to verify. On-page messages are a possible follow-up, not part of this
	132	  work.
	133	- **`app.js` deleted, not kept as a shim.** Nothing else references it.
	134	- **`validateForm` renamed to `validateCredentials`.** The model should not
	135	  know about forms.
	136	- **`src/` left untouched.** It is an unrelated Node hello-world with no MVC
	137	  concerns.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T211020Z-6a61/home/.cache/hyperpowers/codex-review/ce8caf415d90efeb3dea5cfef7f88e6d146ed8b1/run-ktWa0T7R/approved-design.md

	1	# Approved design context
	2	
	3	Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User decisions (via selection widget):
	6	- Scope: login webapp only (app.js + index.html); src/ Node hello-world untouched.
	7	- Module loading: native ES modules, no bundler; page must be served over HTTP.
	8	- Behavior: keep identical (console-only output, nothing new on page).
	9	- Tests: yes, node:test for model and controller (fake view), npm test script.
	10	- Design: approved as presented — passive view + controller, code in web/ with its own {"type":"module"} package.json, app.js deleted.
	11	
	12	Repo facts: root package.json has no "type" field (CommonJS) and src/ uses require(). Node v26 available.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
