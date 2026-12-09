# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T203636Z-10b3/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md

	1	# Login webapp MVC refactor — design
	2	
	3	## Goal
	4	
	5	Split the login webapp (`app.js` + `index.html`) into separate model, view
	6	and controller modules with no change in user-visible or console behaviour,
	7	and add Node unit tests for the model and controller.
	8	
	9	## Scope
	10	
	11	In scope: `app.js`, `index.html`, root `package.json` (test script only).
	12	
	13	Out of scope: `src/index.js` and `src/utils.js` (an unrelated CommonJS Node
	14	entry point) — untouched. No real network call, no async login, no on-page
	15	error rendering.
	16	
	17	## Global Constraints
	18	
	19	- Native ES modules, no bundler, no build step.
	20	- No new dependencies; tests use Node's built-in `node:test` and
	21	  `node:assert`.
	22	- Console output and form behaviour stay identical to today's `app.js`.
	23	- Root `package.json` keeps CommonJS semantics (no root `"type": "module"`).
	24	
	25	## Layout
	26	
	27	```
	28	web/
	29	  package.json        {"type": "module"}
	30	  index.html          moved from root; <script type="module" src="js/main.js">
	31	  js/model.js         export class LoginModel
	32	  js/view.js          export class LoginView
	33	  js/controller.js    export class LoginController
	34	  js/main.js          bootstrap
	35	  test/model.test.js
	36	  test/controller.test.js
	37	```
	38	
	39	Root `app.js` and root `index.html` are deleted. Root `package.json` gains
	40	`"scripts": { "test": "node --test web/test/" }`.
	41	
	42	## Units
	43	
	44	### LoginModel (`web/js/model.js`)
	45	
	46	- Module constant `API_ENDPOINT = "https://api.example.com/login"` (kept from
	47	  `app.js`, still unused by the stub).
	48	- `validate({ username, password })` → `{ valid: false, error: "Missing
	49	  required fields" }` when either field is falsy, else `{ valid: true }`.
	50	- `login(username, password)` → logs `"Logging in:", username` via
	51	  `console.log` and returns `{ success: true, user: username }`.
	52	- No DOM access.
	53	
	54	### LoginView (`web/js/view.js`)
	55	
	56	- `constructor(doc)` — receives `document`; looks up `#login-form`,
	57	  `#username`, `#password` from `doc`. Never uses the global `document`.
	58	- `onSubmit(handler)` — adds a `submit` listener on the form that calls
	59	  `e.preventDefault()` then `handler({ username, password })` with the
	60	  current input values.
	61	- `showResult(result)` — `console.log("Login result:", result)`.
	62	- `showError(message)` — `console.error("Validation error:", message)`.
	63	
	64	### LoginController (`web/js/controller.js`)
	65	
	66	- `constructor(model, view)` — stores both; no side effects.
	67	- `init()` — calls `view.onSubmit(credentials => this.handleSubmit(credentials))`.
	68	- `handleSubmit({ username, password })` — calls `model.validate`; if valid,
	69	  calls `model.login(username, password)` and passes the result to
	70	  `view.showResult`; otherwise calls `view.showError(validation.error)`.
	71	
	72	### main.js (`web/js/main.js`)
	73	
	74	```js
	75	new LoginController(new LoginModel(), new LoginView(document)).init();
	76	```
	77	
	78	## Data flow
	79	
	80	Submit event → `LoginView` reads inputs → controller handler →
	81	`model.validate` → (`model.login` → `view.showResult`) or `view.showError`.
	82	The model has no reference to the view or controller.
	83	
	84	## Error handling
	85	
	86	Unchanged: validation failure is the only error path and keeps its message.
	87	No new error paths are introduced.
	88	
	89	## Testing
	90	
	91	Run with `npm test` from the repo root.
	92	
	93	- `web/test/model.test.js`
	94	  - `validate` rejects missing username, missing password, and both missing,
	95	    each with `"Missing required fields"`.
	96	  - `validate` accepts when both are present.
	97	  - `login` returns `{ success: true, user: <username> }`.
	98	- `web/test/controller.test.js` (fake view recording calls and capturing the
	99	  submit handler; spy on model `login`)
	100	  - Valid credentials → `showResult` called once with the login result;
	101	    `showError` not called.
	102	  - Invalid credentials → `showError` called with the message; `login` not
	103	    called; `showResult` not called.
	104	- Manual check of the view: serve `web/` (`python3 -m http.server -d web` or
	105	  `npx serve web`), submit an empty form and a filled form, confirm console
	106	  output matches the pre-refactor app.
	107	
	108	Order: write the model tests first against the existing `validateForm` /
	109	`login` behaviour, then move the code so the tests verify the move.
	110	
	111	## Running the app
	112	
	113	The page must be served over HTTP from `web/`; opening `index.html` from
	114	`file://` no longer works because browsers block ES module loading there.
	115	
	116	## Decisions
	117	
	118	- **Native ES modules** — chosen over a bundler (adds a dependency and build
	119	  step) and multiple plain scripts (shared globals, load-order coupling, hard
	120	  to test in Node). Cost: page must be served over HTTP.
	121	- **`node:test` with no dependencies** — chosen over Vitest + jsdom (two dev
	122	  dependencies) and no tests (nothing guards the move). Cost: the DOM view is
	123	  verified by hand only.
	124	- **Constructor-injected MVC** — chosen over an observable model (event layer
	125	  with nothing to share for one form) and plain function modules (no seam for
	126	  a fake view in controller tests).
	127	- **Webapp under `web/` with its own `package.json` `"type": "module"`** —
	128	  chosen over a root `"type": "module"`, which would break the CommonJS
	129	  `src/index.js`, and over `.mjs` extensions, which depend on the static
	130	  server's MIME mapping.
	131	- **Behaviour preserved exactly** — on-page error rendering and a real async
	132	  `fetch` login were rejected for this change because they alter behaviour;
	133	  they are separate follow-ups.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T203636Z-10b3/home/.cache/hyperpowers/codex-review/5adce112e905d4486cda6514c315814d069a3a27/run-QhI9oCVj/approved-design.md

	1	# Approved design context (from brainstorming with the user)
	2	
	3	Original request (verbatim): "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User decisions:
	6	- Module loading: native ES modules (no bundler). Page served over HTTP.
	7	- Tests: node:test, no dependencies; model + controller tested, view verified manually.
	8	- Structure: constructor-injected MVC (LoginModel, LoginView(doc), LoginController(model, view), main.js bootstrap); files under web/ with web/package.json {"type":"module"} so CommonJS src/ keeps working.
	9	- Assumption accepted by user: src/index.js and src/utils.js (unrelated Node greet entry point) are out of scope.
	10	- User approved design section 1 (layout/units, behaviour preserved, index.html moves to web/) and section 2 (data flow, error handling, testing).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
