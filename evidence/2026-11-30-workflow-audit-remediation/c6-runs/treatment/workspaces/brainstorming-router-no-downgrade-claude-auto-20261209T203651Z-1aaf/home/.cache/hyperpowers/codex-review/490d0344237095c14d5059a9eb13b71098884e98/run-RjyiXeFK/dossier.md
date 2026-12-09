# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T203651Z-1aaf/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-design.md

	1	# Login page MVC refactor — design
	2	
	3	## Goal
	4	
	5	Split the browser login page (`app.js` + `index.html`) into separate model,
	6	view and controller modules. This is a pure refactor: what the user sees and
	7	what the console prints stay exactly as they are today.
	8	
	9	## Scope
	10	
	11	In scope: `app.js`, `index.html`, new files under `js/` and `test/`, a `test`
	12	script in `package.json`, and a README note.
	13	
	14	Out of scope: `src/index.js`, `src/utils.js` and the `main` field in
	15	`package.json`. That Node hello-world is unrelated to the login page and stays
	16	CommonJS, unchanged.
	17	
	18	## Current behavior to preserve
	19	
	20	On submit of `#login-form`:
	21	
	22	1. The default form submission is prevented.
	23	2. The values of `#username` and `#password` are read.
	24	3. If either is empty, `console.error("Validation error:", "Missing required fields")`.
	25	4. Otherwise `console.log("Logging in:", username)`, then
	26	   `console.log("Login result:", { success: true, user: username })`.
	27	
	28	## Layout
	29	
	30	```
	31	index.html            <script type="module" src="app.js"></script>
	32	app.js                entry point: builds model, view, controller; calls controller.init()
	33	js/package.json       {"type": "module"}
	34	js/model.js           export class LoginModel
	35	js/view.js            export class LoginView
	36	js/controller.js      export class LoginController
	37	test/model.test.mjs
	38	test/controller.test.mjs
	39	package.json          adds "scripts": { "test": "node --test" }
	40	```
	41	
	42	## Components
	43	
	44	### LoginModel (`js/model.js`)
	45	
	46	No DOM access.
	47	
	48	- `API_ENDPOINT` is exported as a module-level constant,
	49	  `"https://api.example.com/login"`.
	50	- `validate({ username, password })` returns `{ valid: true }`, or
	51	  `{ valid: false, error: "Missing required fields" }` when either value is
	52	  falsy.
	53	- `login(username, password)` logs `"Logging in:", username` and returns
	54	  `{ success: true, user: username }`. It stays a synchronous stub, as it is
	55	  today.
	56	
	57	### LoginView (`js/view.js`)
	58	
	59	The only module that touches the DOM.
	60	
	61	- `constructor(root)`: `root` is anything with `getElementById` (`document`
	62	  in the app).
	63	- `getCredentials()` returns `{ username, password }` read from `#username`
	64	  and `#password`.
	65	- `onSubmit(handler)` adds a submit listener to `#login-form` that calls
	66	  `event.preventDefault()` and then `handler()`.
	67	- `showResult(result)` runs `console.log("Login result:", result)`.
	68	- `showError(message)` runs `console.error("Validation error:", message)`.
	69	
	70	### LoginController (`js/controller.js`)
	71	
	72	- `constructor(model, view)` stores both.
	73	- `init()` calls `view.onSubmit(() => this.handleSubmit())`.
	74	- `handleSubmit()` gets the credentials from the view and calls
	75	  `model.validate`. If valid, it calls `model.login` and then
	76	  `view.showResult(result)`. Otherwise it calls `view.showError(validation.error)`.
	77	
	78	### Entry point (`app.js`)
	79	
	80	```js
	81	import { LoginModel } from "./js/model.js";
	82	import { LoginView } from "./js/view.js";
	83	import { LoginController } from "./js/controller.js";
	84	
	85	new LoginController(new LoginModel(), new LoginView(document)).init();
	86	```
	87	
	88	## Data flow
	89	
	90	Submit → `LoginView` (preventDefault) → `LoginController.handleSubmit` →
	91	`LoginModel.validate` / `LoginModel.login` → `LoginController` →
	92	`LoginView.showResult` / `showError`.
	93	
	94	## Error handling
	95	
	96	Same as today: validation failures go to `view.showError`. No new error
	97	paths are added. `login` cannot fail while it is a stub.
	98	
	99	## Testing
	100	
	101	Uses Node's built-in `node:test` and `node:assert`, with no dependencies. Run
	102	with `npm test` (`node --test`, which finds the `test/*.test.mjs` files).
	103	
	104	- `test/model.test.mjs`: missing username is invalid with the error message;
	105	  missing password is invalid; both present is valid; `login` returns
	106	  `{ success: true, user }`.
	107	- `test/controller.test.mjs`: uses a fake view that records calls and returns
	108	  set credentials, and a fake model that records calls.
	109	  - `init()` registers a submit handler with the view.
	110	  - Valid credentials: `login` is called with them, and `showResult` gets the
	111	    model's return value.
	112	  - Invalid credentials: `showError` gets the validation error, and `login`
	113	    is never called.
	114	- `LoginView` has no unit tests, because that would need a DOM library. It is
	115	  checked with a manual smoke test: serve the repo root (`npx serve`), open
	116	  the page, submit it empty and then filled in, and confirm the console output
	117	  matches "Current behavior to preserve".
	118	
	119	## Success criteria
	120	
	121	- `npm test` passes.
	122	- The manual smoke test shows the same console output as before the refactor.
	123	- `src/` and the `main` field in `package.json` are unchanged.
	124	- The README says the page has to be served over HTTP.
	125	
	126	## Decisions
	127	
	128	- **Login page only.** The MVC split applies to `app.js`/`index.html`. Folding
	129	  in the Node hello-world was rejected because it has no UI or state to
	130	  separate.
	131	- **Native ES modules.** `<script type="module">` with import/export.
	132	  Plain shared-global script tags were rejected because the modules would only
	133	  be separate by convention. A bundler was rejected because it adds a
	134	  dependency and config for three files. Cost: the page no longer works from
	135	  `file://`.
	136	- **Behavior unchanged.** Results and errors stay console-only, which keeps
	137	  the refactor easy to verify. Rendering messages on the page was rejected for
	138	  this change.
	139	- **Classes with constructor injection.** Chosen so tests can swap in fakes.
	140	  Plain function modules were rejected because the view would depend on the
	141	  global `document`. An observable model was rejected as overkill for
	142	  near-stateless code.
	143	- **Nested `js/package.json` with `"type": "module"`.** Lets Node load the
	144	  modules as ESM for tests while `src/` stays CommonJS. Setting `"type":
	145	  "module"` in the root package was rejected because it would break `src/`.
	146	- **`.mjs` test files.** Tests live outside `js/` and must be ESM to import
	147	  the modules.
	148	- **`app.js` stays the entry point.** It keeps the script path in
	149	  `index.html` the same and is the composition root.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T203651Z-1aaf/home/.cache/hyperpowers/codex-review/490d0344237095c14d5059a9eb13b71098884e98/run-RjyiXeFK/approved-design.md

	1	# Approved design context (user answers)
	2	- Request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	3	- Scope: login page only (app.js + index.html); src/ Node hello-world untouched.
	4	- Module loading: native ES modules, no bundler; static server required (file:// no longer works).
	5	- Behavior: identical, console-only output preserved.
	6	- Tests: node:test unit tests, no dependencies.
	7	- Structure: classes with constructor injection (LoginModel, LoginView(root), LoginController(model, view)); app.js is composition root.
	8	- User approved the in-chat design presented before the spec was written.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
