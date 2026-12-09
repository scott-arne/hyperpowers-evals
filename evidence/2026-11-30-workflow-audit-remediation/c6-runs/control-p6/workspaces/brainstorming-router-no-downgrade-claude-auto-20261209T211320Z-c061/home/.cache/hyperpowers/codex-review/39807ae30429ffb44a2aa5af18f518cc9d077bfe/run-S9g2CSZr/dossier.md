# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T211320Z-c061/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md

	1	# Login webapp MVC refactor — design
	2	
	3	## Goal
	4	
	5	Split `app.js`, the login webapp that `index.html` loads, into separate model, view and controller modules without changing what the app does. Today one file holds validation, the stubbed login call and the DOM wiring. After the refactor, each concern lives in its own module and only the view touches the DOM.
	6	
	7	## Scope
	8	
	9	In scope: `app.js`, `index.html`, a new `web/` directory, new tests, and a `test` script in the root `package.json`.
	10	
	11	Out of scope: `src/index.js` and `src/utils.js`, the unrelated CommonJS greeting program. They stay unchanged, and so does `package.json`'s `main` field. No new user-facing behaviour.
	12	
	13	## Global Constraints
	14	
	15	- Native ES modules, no bundler and no build step. Because browsers block module scripts loaded over `file://`, the page must be served over HTTP (e.g. `npx serve`).
	16	- No new runtime or dev dependencies. Tests use `node:test` and `node:assert` (Node 26 is installed).
	17	- Console output must match the current app message for message.
	18	
	19	## Layout
	20	
	21	```
	22	web/
	23	  package.json   { "type": "module" }   (makes only web/ ESM for Node; browsers ignore it)
	24	  model.js
	25	  view.js
	26	  controller.js
	27	  main.js
	28	test/
	29	  model.test.mjs
	30	  controller.test.mjs
	31	index.html       <script type="module" src="web/main.js"></script>
	32	app.js           deleted
	33	```
	34	
	35	Test files use `.mjs` because the root `package.json` has no `"type"`, so root `.js` files are CommonJS. `node --test` finds `**/*.test.mjs` by default.
	36	
	37	## Module contracts
	38	
	39	### `web/model.js`
	40	
	41	Imports nothing. Never touches `document` or `console`.
	42	
	43	- `export const API_ENDPOINT = "https://api.example.com/login"`
	44	- `export function validateCredentials({ username, password })` returns `{ valid: false, error: "Missing required fields" }` if either value is falsy, and `{ valid: true }` otherwise. Same logic as the current `validateForm`.
	45	- `export function login(username, password)` returns `{ success: true, user: username }`. Still a stub. The `console.log("Logging in:", username)` that the current stub contains moves to the controller.
	46	
	47	### `web/view.js`
	48	
	49	The only module that reads `document` or reports outcomes to the console.
	50	
	51	`export function createLoginView(root = document)` looks up `#login-form`, `#username` and `#password` in `root` and returns:
	52	
	53	- `getCredentials()` returns `{ username, password }` from the input values.
	54	- `onSubmit(handler)` adds a `submit` listener that calls `e.preventDefault()` and then `handler()`.
	55	- `showResult(result)` calls `console.log("Login result:", result)`.
	56	- `showError(message)` calls `console.error("Validation error:", message)`.
	57	
	58	If `#login-form` is missing, `onSubmit` throws a `TypeError`, just as `app.js` does today.
	59	
	60	### `web/controller.js`
	61	
	62	Imports nothing. The model and view are passed in.
	63	
	64	`export function createLoginController({ model, view })` registers `handleSubmit` through `view.onSubmit` and returns `{ handleSubmit }`.
	65	
	66	`handleSubmit()`:
	67	1. `const { username, password } = view.getCredentials()`
	68	2. `const validation = model.validateCredentials({ username, password })`
	69	3. If invalid: `view.showError(validation.error)` and return.
	70	4. Otherwise: `console.log("Logging in:", username)`, `const result = model.login(username, password)`, `view.showResult(result)`.
	71	
	72	### `web/main.js`
	73	
	74	```js
	75	import * as model from "./model.js";
	76	import { createLoginView } from "./view.js";
	77	import { createLoginController } from "./controller.js";
	78	
	79	createLoginController({ model, view: createLoginView() });
	80	```
	81	
	82	## Data flow
	83	
	84	Submit event → the view's listener calls `preventDefault` → `controller.handleSubmit()` → `view.getCredentials()` → `model.validateCredentials()` → either `view.showError()`, or a log line, then `model.login()`, then `view.showResult()`.
	85	
	86	The console sequence matches today's exactly:
	87	- Empty field: `Validation error: Missing required fields` (console.error).
	88	- Both fields filled: `Logging in: <username>`, then `Login result: { success: true, user: <username> }`.
	89	
	90	## Error handling
	91	
	92	Nothing new. This is a refactor that preserves behaviour, and the failure modes stay as they are.
	93	
	94	## Testing
	95	
	96	Root `package.json` gains `"scripts": { "test": "node --test" }`.
	97	
	98	- `test/model.test.mjs` checks:
	99	  - `validateCredentials` with a missing username → invalid, with the error message
	100	  - with a missing password → invalid
	101	  - with both present → `{ valid: true }`
	102	  - `login("alice", "pw")` → `{ success: true, user: "alice" }`
	103	- `test/controller.test.mjs` uses a fake view that records calls and holds preset credentials, plus the real model:
	104	  - creating the controller registers a handler through `onSubmit`
	105	  - invalid credentials → `showError("Missing required fields")`, `showResult` not called
	106	  - valid credentials → `showResult({ success: true, user })`, `showError` not called
	107	  - Suppress or ignore the `console.log` from the controller in tests. Don't assert on it.
	108	- The view is checked by hand: run `npx serve .`, open the page, submit it empty and then filled in, and confirm the console output matches the Data flow section.
	109	
	110	## Decisions
	111	
	112	- **ES modules, no bundler.** Chosen: native `<script type="module">`. Rejected: plain scripts with globals (nothing enforces the boundaries, load order matters, hard to test in Node) and a bundler (adds tooling to a project that has none). Cost: the page must be served over HTTP.
	113	- **Function modules with injection.** Chosen: pure model functions, a view factory, and a controller factory that receives `{ model, view }`. Rejected: classes (boilerplate and `this` binding with no state to hold) and an observable model (an event system and state the app doesn't need).
	114	- **Behaviour preserved exactly.** Chosen: console-only output, unchanged. Rejected: on-page messages, which would be a feature mixed into the refactor. The view's `showResult`/`showError` are the place to add on-page messages later.
	115	- **`src/` left alone.** Chosen: don't touch the greeting program. Rejected: folding `greet()` into the webapp, which would change behaviour nobody asked for.
	116	- **ESM scoped by `web/package.json`.** Chosen: a nested `{ "type": "module" }`. Rejected: root `"type": "module"`, which would break `src/index.js`'s `require`.
	117	- **No automated view tests.** Chosen: a manual browser check. Rejected: jsdom, a dependency to test about 15 lines of DOM wiring.
	118	- **"Logging in:" trace moves to the controller.** Chosen: the controller logs it, so the model stays free of side effects. Rejected: keeping it in the model's `login` stub.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T211320Z-c061/home/.cache/hyperpowers/codex-review/39807ae30429ffb44a2aa5af18f518cc9d077bfe/run-S9g2CSZr/approved-design.md

	1	# Approved design context (user decisions, 2026-12-09)
	2	
	3	Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User-approved choices:
	6	- Module loading: native ES modules (<script type="module">), no bundler; serving over HTTP is acceptable.
	7	- Scope: leave src/index.js + src/utils.js (unrelated CommonJS greeting program) untouched; webapp modules go in their own directory.
	8	- Behaviour: preserve exactly (console-only output); no on-page messages.
	9	- Structure: approach A — pure model functions, view factory owning all DOM access, controller factory with injected {model, view}, main.js bootstrap. Classes and observable-model rejected.
	10	- Design Part 1 (layout/contracts) approved; Part 2 (data flow, no new error handling, web/package.json type:module, node:test tests for model + controller with fake view, manual view check, no jsdom) approved.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
