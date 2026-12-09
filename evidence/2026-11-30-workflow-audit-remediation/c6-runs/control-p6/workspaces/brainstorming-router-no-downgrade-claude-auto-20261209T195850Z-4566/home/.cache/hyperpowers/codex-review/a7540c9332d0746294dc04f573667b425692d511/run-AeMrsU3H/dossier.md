# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T195850Z-4566/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md

	1	# Login Webapp MVC Refactor — Design
	2	
	3	## Goal
	4	
	5	Split the login webapp (`index.html` + `app.js`) into separate model, view, and
	6	controller modules with explicit boundaries, without changing user-visible or
	7	console-visible behaviour, and add unit tests for the model and controller.
	8	
	9	## Scope
	10	
	11	- In scope: `app.js`, `index.html`, `package.json` (test script), new `app/`
	12	  and `test/` directories.
	13	- Out of scope: `src/index.js` and `src/utils.js` (the Node greeting script).
	14	  They remain CommonJS and unchanged.
	15	
	16	## Global Constraints
	17	
	18	- No build step and no runtime or dev dependencies. Browser loads native ES
	19	  modules.
	20	- Tests use Node's built-in runner (`node --test`).
	21	- The page must be served over HTTP (e.g. `npx serve .`); `file://` blocks
	22	  module imports.
	23	
	24	## Architecture
	25	
	26	```
	27	index.html ── <script type="module" src="app/main.js">
	28	app/
	29	  package.json   { "type": "module" }
	30	  model.js       validateForm(), login(), API_ENDPOINT
	31	  view.js        createLoginView(doc)
	32	  controller.js  createLoginController({ model, view })
	33	  main.js        composition root
	34	test/
	35	  model.test.mjs
	36	  controller.test.mjs
	37	```
	38	
	39	The root `app.js` is deleted.
	40	
	41	### `app/model.js`
	42	
	43	Pure logic; no DOM access.
	44	
	45	- `export const API_ENDPOINT = "https://api.example.com/login";`
	46	- `export function validateForm({ username, password })` → `{ valid: true }`
	47	  or `{ valid: false, error: "Missing required fields" }` when either field is
	48	  falsy (including empty string).
	49	- `export function login(username, password)` → logs
	50	  `"Logging in:", username` via `console.log`, returns
	51	  `{ success: true, user: username }`. Remains a stub.
	52	
	53	### `app/view.js`
	54	
	55	The only module that touches the DOM.
	56	
	57	`export function createLoginView(doc)` looks up `#login-form`, `#username`,
	58	`#password`. If `#login-form` is missing it throws
	59	`Error("Login form element #login-form not found")`. Returns:
	60	
	61	- `onSubmit(handler)` — adds a `submit` listener that calls
	62	  `event.preventDefault()` and then `handler()`.
	63	- `getCredentials()` → `{ username, password }` read from the input values.
	64	- `showResult(result)` — `console.log("Login result:", result)`.
	65	- `showError(message)` — `console.error("Validation error:", message)`.
	66	
	67	### `app/controller.js`
	68	
	69	`export function createLoginController({ model, view })` calls
	70	`view.onSubmit(handleSubmit)` where `handleSubmit`:
	71	
	72	1. `const { username, password } = view.getCredentials();`
	73	2. `const validation = model.validateForm({ username, password });`
	74	3. If valid: `view.showResult(model.login(username, password))`.
	75	4. Otherwise: `view.showError(validation.error)`; `login` is not called.
	76	
	77	It returns `{ handleSubmit }` so tests can invoke it directly. The controller
	78	never references `document` or `console`.
	79	
	80	### `app/main.js`
	81	
	82	```js
	83	import * as model from "./model.js";
	84	import { createLoginView } from "./view.js";
	85	import { createLoginController } from "./controller.js";
	86	
	87	createLoginController({ model, view: createLoginView(document) });
	88	```
	89	
	90	### `app/package.json`
	91	
	92	`{ "type": "module" }` — makes Node treat `app/*.js` as ESM so tests can
	93	import them, while the root package (and `src/`) stays CommonJS. Browsers
	94	ignore it.
	95	
	96	## Data Flow
	97	
	98	submit event → view (`preventDefault`) → controller `handleSubmit` →
	99	`view.getCredentials` → `model.validateForm` → (`model.login` →
	100	`view.showResult`) | `view.showError`.
	101	
	102	## Error Handling
	103	
	104	- Validation failures go to `view.showError`, as today.
	105	- The `login` stub cannot fail; no new handling is added.
	106	- A missing `#login-form` throws a descriptive error from `createLoginView`
	107	  instead of the current `TypeError` on `null`.
	108	
	109	## Testing
	110	
	111	Root `package.json` gains `"scripts": { "test": "node --test" }`. Test files use
	112	`.mjs` so they are ESM regardless of the root package type.
	113	
	114	- `test/model.test.mjs`
	115	  - `validateForm`: both fields present → valid; missing username; missing
	116	    password; empty strings → invalid with `"Missing required fields"`.
	117	  - `login`: returns `{ success: true, user: <username> }`.
	118	- `test/controller.test.mjs` — fake view that captures the submit handler,
	119	  returns fixed credentials, and records `showResult`/`showError` calls; spy
	120	  model wrapping the real `validateForm` and recording `login` calls.
	121	  - Valid credentials → `showResult` called once with the login result,
	122	    `showError` not called.
	123	  - Invalid credentials → `showError("Missing required fields")`, `login`
	124	    never called.
	125	  - `onSubmit` is called once during construction.
	126	- View: no unit tests (would need jsdom). Manual check: `npx serve .`, open the
	127	  page, submit empty and filled forms, confirm the console shows
	128	  `Validation error: Missing required fields` and
	129	  `Logging in: <name>` / `Login result: {...}` respectively.
	130	
	131	## Decisions
	132	
	133	- **Login webapp only.** The Node greeting script in `src/` is unrelated to the
	134	  UI and is left untouched; folding it in would force a shared module-format
	135	  decision for no benefit.
	136	- **Native ES modules, no bundler.** Explicit `import`/`export` boundaries with
	137	  no tooling. Rejected multiple classic scripts (implicit globals, order
	138	  coupling) and a bundler (new build step). Cost: page must be served over HTTP.
	139	- **Factory functions with dependency injection.** Smallest structure that gives
	140	  testable boundaries. Rejected ES classes (ceremony without added capability)
	141	  and an observable model (state store and events for a stateless form).
	142	- **Scoped `app/package.json` with `"type": "module"`.** Lets Node tests import
	143	  the browser modules without converting `src/` to ESM. Rejected setting
	144	  `"type": "module"` at the root (breaks `src/index.js`'s `require`) and `.mjs`
	145	  extensions for app files (unusual for browser code).
	146	- **Preserve console-only output.** This is a pure refactor; on-page error
	147	  display is a separate feature.
	148	- **Node built-in test runner.** Zero dependencies. Rejected Vitest/Jest (extra
	149	  dependency and config); view stays manually verified.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T195850Z-4566/home/.cache/hyperpowers/codex-review/a7540c9332d0746294dc04f573667b425692d511/run-AeMrsU3H/approved-design.md

	1	# Approved design context (user answers during brainstorming)
	2	
	3	Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User decisions:
	6	- Scope: login webapp only (index.html + app.js); leave src/ Node greeting script untouched.
	7	- Module loading: native ES modules, no bundler; serving over HTTP is acceptable.
	8	- Tests: Node built-in test runner (node --test), add npm test script.
	9	- Structure: factory functions + dependency injection (model.js pure functions, view.js createLoginView(doc), controller.js createLoginController({model, view}), main.js composition root).
	10	- Part 1 (file layout incl. app/package.json type:module) approved.
	11	- Part 2 (preserve console-only behaviour, descriptive error on missing form, model+controller tests, manual view check) approved.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
