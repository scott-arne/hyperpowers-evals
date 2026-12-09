# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T194720Z-8955/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

	1	# MVC Refactor of the Login Webapp — Design
	2	
	3	## Goal
	4	
	5	Split `app.js` (model logic, DOM access and event wiring in one file) into
	6	separate model, view and controller modules, without changing what the user
	7	sees, and add tests that the separation makes possible.
	8	
	9	## Scope
	10	
	11	- In scope: `app.js`, `index.html`, `package.json`, `README.md`, new `js/` and
	12	  `test/` directories.
	13	- Out of scope: `src/index.js` and `src/utils.js` (an unrelated CommonJS Node
	14	  example). They must keep working unchanged.
	15	
	16	## Global Constraints
	17	
	18	- Native ES modules, no bundler, no new dependencies.
	19	- Tests use Node's built-in `node:test` and `node:assert`.
	20	- User-visible behavior is unchanged: same validation rule and message, same
	21	  console output, same stub login result.
	22	
	23	## Architecture
	24	
	25	| File | Responsibility | Depends on |
	26	|------|----------------|------------|
	27	| `js/model.js` | Data and business rules: `API_ENDPOINT`, `validateCredentials`, `login`. No DOM access. | nothing |
	28	| `js/view.js` | All DOM access: reading inputs, listening for submit, presenting results. | a `document`-like object passed in |
	29	| `js/controller.js` | Handles the submit flow by coordinating model and view. | model and view passed in |
	30	| `js/main.js` | Entry point: builds the real view from `document` and starts the controller. | all three |
	31	
	32	### Interfaces
	33	
	34	`js/model.js`
	35	- `export const API_ENDPOINT = "https://api.example.com/login"`
	36	- `export function validateCredentials({ username, password })` returns
	37	  `{ valid: true }` or `{ valid: false, error: "Missing required fields" }`.
	38	  Either field being falsy counts as missing.
	39	- `export function login(username, password)` logs `"Logging in:", username`
	40	  and returns `{ success: true, user: username }` (stub, as today).
	41	
	42	`js/view.js`
	43	- `export function createLoginView(doc)` returns:
	44	  - `getCredentials()` returns `{ username, password }` from `#username` and
	45	    `#password`.
	46	  - `onSubmit(handler)` attaches a submit listener to `#login-form`, calls
	47	    `preventDefault()`, then calls `handler()`.
	48	  - `showResult(result)` calls `console.log("Login result:", result)`.
	49	  - `showError(message)` calls `console.error("Validation error:", message)`.
	50	
	51	`js/controller.js`
	52	- `export function createLoginController({ model, view })` registers a handler
	53	  via `view.onSubmit` that reads the credentials, validates them, and either
	54	  calls `model.login` then `view.showResult`, or calls `view.showError` with
	55	  the validation error. Returns `{ handleSubmit }` so tests can trigger the flow
	56	  directly.
	57	
	58	`js/main.js`
	59	- Imports the three modules and calls
	60	  `createLoginController({ model, view: createLoginView(document) })`.
	61	
	62	### Data flow
	63	
	64	submit event → view (`preventDefault`) → controller `handleSubmit` →
	65	`view.getCredentials()` → `model.validateCredentials` →
	66	valid: `model.login` → `view.showResult` / invalid: `view.showError`.
	67	
	68	### Module type
	69	
	70	Node decides the module type of `.js` files from the nearest `package.json`.
	71	Setting `"type": "module"` at the root would break the CommonJS `src/`. So
	72	`js/package.json` and `test/package.json` each contain `{"type": "module"}`,
	73	and the root `package.json` stays CommonJS. Browsers ignore these files.
	74	
	75	### HTML
	76	
	77	`index.html` replaces `<script src="app.js">` with
	78	`<script type="module" src="js/main.js"></script>`. `app.js` is deleted.
	79	
	80	## Error handling
	81	
	82	The only error path is validation failure, which goes to `view.showError`.
	83	The stub `login` cannot fail, and the design doesn't invent failure handling
	84	for it.
	85	
	86	## Testing
	87	
	88	- `test/model.test.js`: `validateCredentials` with missing username, missing
	89	  password, both missing, and both present; `login` return value.
	90	- `test/controller.test.js`: a fake view that records calls and exposes the
	91	  registered submit handler. Valid credentials lead to `showResult` with the
	92	  login result and no `showError`. Missing fields lead to `showError` with
	93	  `"Missing required fields"` and no `showResult`.
	94	- `package.json` gets `"scripts": { "test": "node --test" }`.
	95	- Manual check: serve the directory and submit the form in a browser.
	96	- `node src/index.js` still prints `Hello, world!`.
	97	
	98	## Documentation
	99	
	100	`README.md` gets a short section on running the app (`python3 -m http.server`
	101	or `npx serve .`, because ES modules don't load over `file://`) and running
	102	the tests (`npm test`).
	103	
	104	## Decisions
	105	
	106	- **Native ES modules:** chosen over several plain `<script>` tags (implicit
	107	  globals, order-sensitive, not importable in Node) and over a bundler (adds a
	108	  dependency and a build step to a project with neither).
	109	- **Nested `package.json` files for module type:** chosen over a root
	110	  `"type": "module"`, which would break the unrelated CommonJS `src/` code, and
	111	  over `.mjs` extensions, which depend on servers sending the right MIME type.
	112	- **The view keeps console output:** chosen over rendering messages into the
	113	  page, to keep behavior identical. On-page messages would be a separate change.
	114	- **Dependencies passed in (view gets `doc`, controller gets `model` and `view`):**
	115	  chosen over modules importing each other directly, so the controller can be
	116	  tested with a fake view and no DOM.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T194720Z-8955/home/.cache/hyperpowers/codex-review/85afc0b45c71cce6a7c4229edb3062fba8f9fdca/run-EgRO6SJJ/approved-design.md

	1	# Approved design context (from the user conversation)
	2	- User request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	3	- User chose: native ES modules (no bundler, no build step).
	4	- User chose: add node:test tests for model and controller.
	5	- User approved the in-chat design (js/model.js, js/view.js, js/controller.js, js/main.js; nested package.json for module type; view keeps console output; src/ untouched) with "looks good, go ahead".


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
