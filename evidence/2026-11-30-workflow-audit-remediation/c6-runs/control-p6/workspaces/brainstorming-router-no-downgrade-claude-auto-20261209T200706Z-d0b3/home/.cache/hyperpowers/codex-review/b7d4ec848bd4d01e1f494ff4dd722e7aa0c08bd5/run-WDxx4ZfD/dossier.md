# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T200706Z-d0b3/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md

	1	# Login form MVC refactor: design
	2	
	3	## Goal
	4	
	5	Split the browser login form, which currently lives in one file (`app.js`), into
	6	separate model, view and controller modules. Behavior must not change. Add unit
	7	tests that pin that behavior down.
	8	
	9	## Scope
	10	
	11	In scope: `app.js`, `index.html`, `package.json` (test script), `README.md`
	12	(how to run).
	13	
	14	Out of scope: `src/index.js` and `src/utils.js`, the Node greeting script. It
	15	has no UI or state and stays CommonJS and untouched.
	16	
	17	## Global constraints
	18	
	19	- Native ES modules, no bundler, no runtime or dev dependencies.
	20	- Tests use Node's built-in `node:test` and `node:assert`.
	21	- Only `js/view.js` and `js/main.js` may reference `document` or other browser
	22	  globals.
	23	
	24	## Architecture
	25	
	26	Passive-view MVC. The controller sits between a pure model and a DOM view.
	27	The model and view never import or reference each other.
	28	
	29	```
	30	index.html            <script type="module" src="js/main.js">
	31	js/package.json       {"type": "module"}
	32	js/model.js           pure logic, no browser globals
	33	js/view.js            DOM access only
	34	js/controller.js      connects view events to model calls
	35	js/main.js            entry point: builds view and controller
	36	test/model.test.mjs
	37	test/controller.test.mjs
	38	app.js                deleted
	39	```
	40	
	41	`js/package.json` makes Node treat `js/*.js` as ES modules so the tests can
	42	import them. Because it is scoped to `js/`, `src/` stays CommonJS.
	43	
	44	## Interfaces
	45	
	46	### `js/model.js`
	47	
	48	- `export const API_ENDPOINT = "https://api.example.com/login"`
	49	- `export function validateForm({ username, password })` returns
	50	  `{ valid: true }`, or `{ valid: false, error: "Missing required fields" }`
	51	  when either field is falsy. Never throws.
	52	- `export function login(username, password)` logs `"Logging in:", username`
	53	  and returns `{ success: true, user: username }`. Synchronous stub, same as
	54	  today.
	55	
	56	### `js/view.js`
	57	
	58	`export function createLoginView(root = document)` returns:
	59	
	60	- `onSubmit(handler)` attaches a submit listener to `#login-form`. On submit
	61	  it calls `preventDefault()`, reads `#username` and `#password`, and calls
	62	  `handler({ username, password })`.
	63	- `showSuccess(result)` calls `console.log("Login result:", result)`.
	64	- `showError(message)` calls `console.error("Validation error:", message)`.
	65	
	66	If `#login-form` is not found under `root`, `createLoginView` throws
	67	`Error("Login form #login-form not found")`.
	68	
	69	### `js/controller.js`
	70	
	71	`export function createLoginController({ model, view })` registers a
	72	submit handler through `view.onSubmit`. For each submission:
	73	
	74	1. `const v = model.validateForm({ username, password })`
	75	2. If `!v.valid`: `view.showError(v.error)` and stop. `login` is not called.
	76	3. Otherwise: `view.showSuccess(model.login(username, password))`
	77	
	78	The model and view are passed in as arguments, not imported, so tests can
	79	pass fakes.
	80	
	81	### `js/main.js`
	82	
	83	```js
	84	import * as model from "./model.js";
	85	import { createLoginView } from "./view.js";
	86	import { createLoginController } from "./controller.js";
	87	
	88	createLoginController({ model, view: createLoginView() });
	89	```
	90	
	91	## Error handling
	92	
	93	- The model reports validation failures as return values, not exceptions.
	94	- The view fails fast with a clear message if the form markup is missing.
	95	- There is no network call, so there are no network errors to handle.
	96	
	97	## Testing
	98	
	99	`package.json` gains `"scripts": { "test": "node --test" }`.
	100	
	101	- `test/model.test.mjs`: missing username → invalid with the error message;
	102	  missing password → invalid; both present → `{ valid: true }`;
	103	  `login("alice", "x")` → `{ success: true, user: "alice" }`.
	104	- `test/controller.test.mjs`: a fake view records the handler and its
	105	  `showSuccess`/`showError` calls; a fake or spied model records `login`
	106	  calls. Invalid input → `showError("Missing required fields")`, `login`
	107	  not called. Valid input → `login` called with the credentials and
	108	  `showSuccess` receives its result.
	109	- The real DOM view is not unit-tested. It is checked manually once: serve
	110	  the repo over HTTP, submit the form empty and filled, and confirm the
	111	  console output matches the pre-refactor output.
	112	
	113	## Running
	114	
	115	ES modules don't load from `file://`. README gains a "Running" note: serve
	116	the repo root with a static server (e.g. `python3 -m http.server`) and open
	117	`http://localhost:8000/`.
	118	
	119	## Decisions
	120	
	121	- **Login form only.** The MVC split covers `app.js`/`index.html`. Rejected:
	122	  also restructuring `src/` (no UI or state, so MVC would be ceremony) and
	123	  merging the two apps (changes behavior and the entry point).
	124	- **Native ES modules.** Rejected: plain scripts sharing a global (implicit
	125	  load order) and a bundler (adds tooling to a project with none). Cost
	126	  accepted: the page must be served over HTTP.
	127	- **Passive view with the controller in the middle.** Rejected: an
	128	  observable model (an event system for one form) and a single class with
	129	  sections (boundaries by convention only).
	130	- **Keep behavior identical.** Results still go to the console and `login`
	131	  stays synchronous. Showing messages on the page or making login async
	132	  would be features, not part of this refactor.
	133	- **`node:test` with no dependencies.** Model and controller are tested;
	134	  the DOM view is checked manually. Rejected: jsdom (a dependency to test a
	135	  view that is a few lines long) and no tests (nothing would confirm
	136	  behavior is preserved).


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T200706Z-d0b3/home/.cache/hyperpowers/codex-review/b7d4ec848bd4d01e1f494ff4dd722e7aa0c08bd5/run-WDxx4ZfD/approved-design.md

	1	# Approved design decisions (user answers during brainstorming)
	2	- Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	3	- Scope: login form only (app.js + index.html); src/ Node greeting script untouched.
	4	- Module system: native ES modules, no bundler; page must be served over HTTP.
	5	- Tests: node:test, no dependencies; model + controller (fake view) tested; DOM view checked manually.
	6	- Approach: passive view, controller mediates; model and view never reference each other.
	7	- Part 1 (files/interfaces) approved; Part 2 (behavior identical, errors as values, tests, README note) approved.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
