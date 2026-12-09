# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T202751Z-c702/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

	1	# MVC Refactor of the Login App — Design
	2	
	3	## Goal
	4	
	5	Split the browser login app (`app.js`) into separate model, view, and
	6	controller modules with no change in user-visible behavior, and add unit
	7	tests that prove the model and controller behave as before.
	8	
	9	## Scope
	10	
	11	In scope: `app.js`, `index.html`, `package.json`, `README.md`, new files under
	12	`js/` and `test/`.
	13	
	14	Out of scope: `src/index.js` and `src/utils.js` (an unrelated CommonJS greeting
	15	script the page never loads). They are not modified and must keep running with
	16	`node src/index.js`.
	17	
	18	## Current behavior (must be preserved)
	19	
	20	On submit of `#login-form`, the page:
	21	
	22	1. Calls `preventDefault()` on the submit event.
	23	2. Reads `#username` and `#password` values.
	24	3. If either is falsy (including empty string), logs
	25	   `console.error("Validation error:", "Missing required fields")`.
	26	4. Otherwise logs `console.log("Logging in:", username)`, then
	27	   `console.log("Login result:", { success: true, user: username })`.
	28	
	29	Nothing is rendered to the page. `API_ENDPOINT` is
	30	`"https://api.example.com/login"` and is defined but not used for any request.
	31	
	32	## Architecture
	33	
	34	Passive View + Controller. The Model is pure, the View is a thin DOM adapter,
	35	the Controller holds the flow and receives both through its constructor.
	36	
	37	### `js/model.js` (ES module)
	38	
	39	- `export const API_ENDPOINT = "https://api.example.com/login";`
	40	- `export function validateForm(formData)` returns
	41	  `{ valid: false, error: "Missing required fields" }` when
	42	  `formData.username` or `formData.password` is falsy, otherwise
	43	  `{ valid: true }`.
	44	- `export function login(username, password)` logs
	45	  `console.log("Logging in:", username)` and returns
	46	  `{ success: true, user: username }`.
	47	- No DOM access.
	48	
	49	### `js/view.js` (ES module)
	50	
	51	`export class LoginView`
	52	
	53	- `constructor(root)` takes a `document`-like object (anything with
	54	  `getElementById`).
	55	- `getCredentials()` returns `{ username, password }` from the `value` of
	56	  `#username` and `#password`.
	57	- `onSubmit(handler)` attaches a `submit` listener to `#login-form` that calls
	58	  `event.preventDefault()` and then `handler()` with no arguments.
	59	- `showResult(result)` runs `console.log("Login result:", result)`.
	60	- `showError(message)` runs `console.error("Validation error:", message)`.
	61	
	62	Console output belongs to the View so a later on-page display changes only this
	63	file.
	64	
	65	### `js/controller.js` (ES module)
	66	
	67	`export class LoginController`
	68	
	69	- `constructor(view, model)` stores both. `model` is any object exposing
	70	  `validateForm` and `login` (in production, the `js/model.js` module
	71	  namespace).
	72	- `init()` calls `view.onSubmit(() => this.handleSubmit())`.
	73	- `handleSubmit()`:
	74	  1. `const { username, password } = view.getCredentials()`
	75	  2. `const validation = model.validateForm({ username, password })`
	76	  3. If `validation.valid`: `view.showResult(model.login(username, password))`
	77	  4. Else: `view.showError(validation.error)`
	78	
	79	### `app.js` (entry point, ES module)
	80	
	81	Wiring only:
	82	
	83	```js
	84	import * as model from "./js/model.js";
	85	import { LoginView } from "./js/view.js";
	86	import { LoginController } from "./js/controller.js";
	87	
	88	new LoginController(new LoginView(document), model).init();
	89	```
	90	
	91	### `index.html`
	92	
	93	The script tag becomes `<script type="module" src="app.js"></script>`. No other
	94	markup changes.
	95	
	96	### Module-type configuration
	97	
	98	- `js/package.json` contains `{ "type": "module" }` so Node treats `js/*.js` as
	99	  ES modules for tests.
	100	- Root `package.json` keeps no `"type"` field, so `src/*.js` stays CommonJS.
	101	- Tests are `.mjs` files so they are ES modules regardless of the root setting.
	102	- `app.js` sits at the root and is only loaded by the browser as a module; Node
	103	  never runs it.
	104	
	105	## Data flow
	106	
	107	submit event → `LoginView` (preventDefault) → `LoginController.handleSubmit`
	108	→ `view.getCredentials` → `model.validateForm` → either `model.login` →
	109	`view.showResult`, or `view.showError`.
	110	
	111	## Error handling
	112	
	113	The only error path is validation failure, reported through
	114	`view.showError`. The stub `login` cannot fail; no new error handling is added.
	115	
	116	## Testing
	117	
	118	Runner: Node's built-in `node:test` with `node:assert/strict`, no dependencies.
	119	Root `package.json` gains `"scripts": { "test": "node --test" }`, relying on
	120	Node's default discovery of `**/*.test.mjs` (Node v26 in this environment).
	121	
	122	- `test/model.test.mjs`
	123	  - `validateForm` returns `{ valid: true }` for non-empty username and password.
	124	  - Returns the missing-fields error when username is missing, when password is
	125	    missing, and when either is an empty string.
	126	  - `login("alice", "pw")` returns `{ success: true, user: "alice" }`.
	127	- `test/controller.test.mjs` (fake View object recording calls; real model)
	128	  - `init()` registers a handler via `view.onSubmit`.
	129	  - Valid credentials: `showResult` called once with
	130	    `{ success: true, user: "alice" }`; `showError` not called.
	131	  - Invalid credentials: `showError` called once with
	132	    `"Missing required fields"`; `showResult` not called.
	133	- The View is not unit tested (thin DOM adapter; no E2E per decision below).
	134	
	135	Manual check: serve the repo root with a static server, submit the form empty
	136	and filled, and confirm the console output matches "Current behavior".
	137	
	138	Success criteria: `npm test` passes; `node src/index.js` still prints
	139	`Hello, world!`; manual check matches current behavior.
	140	
	141	## Documentation
	142	
	143	`README.md` gains a short "Running" note: the page uses ES modules, so open it
	144	through a local static server (for example `npx serve .`) rather than
	145	`file://`, and run tests with `npm test`.
	146	
	147	## Decisions
	148	
	149	- **Scope limited to the login app.** Chosen: refactor `app.js` only. Rejected:
	150	  folding `src/` greeting code into MVC (unrelated Node script, churn without
	151	  benefit) and deleting `src/` (not requested).
	152	- **Native ES modules, no bundler.** Chosen: `<script type="module">` with
	153	  `import`/`export`. Rejected: global-sharing plain scripts (weak boundaries,
	154	  hard to test) and a bundler (setup out of proportion to app size). Cost: the
	155	  page needs a static server instead of `file://`.
	156	- **Behavior kept identical.** Chosen: console-only output, owned by the View.
	157	  Rejected: on-page messages (a feature, not a refactor).
	158	- **Passive View + Controller.** Chosen: constructor-injected View and Model.
	159	  Rejected: observer-style MVC (no changing state to observe) and plain function
	160	  modules (harder to substitute a fake View).
	161	- **Unit tests via `node:test`.** Chosen: model and controller unit tests.
	162	  Rejected: no tests (no proof of preserved behavior) and Playwright E2E
	163	  (dependency and browser install weight).
	164	- **New code under `js/` with a scoped `package.json`.** Chosen: `js/` with
	165	  `{ "type": "module" }`. Rejected: root `"type": "module"` (breaks CommonJS
	166	  `src/`) and putting files in `src/` (mixes with the Node script).


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T202751Z-c702/home/.cache/hyperpowers/codex-review/38444a2b722183189f14e542e4e9f266452fb903/run-36RLtXQk/approved-design.md

	1	# Approved design context (user answers, 2026-12-09)
	2	Request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	3	- Scope: login app (app.js) only; leave src/ greeting script alone.
	4	- Modules: native ES modules, no bundler.
	5	- Behavior: keep identical (console-only output).
	6	- Tests: unit tests via node:test (model + controller, fake View).
	7	- Approach approved: Passive View + Controller; new code under js/ with scoped js/package.json {"type":"module"}.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
