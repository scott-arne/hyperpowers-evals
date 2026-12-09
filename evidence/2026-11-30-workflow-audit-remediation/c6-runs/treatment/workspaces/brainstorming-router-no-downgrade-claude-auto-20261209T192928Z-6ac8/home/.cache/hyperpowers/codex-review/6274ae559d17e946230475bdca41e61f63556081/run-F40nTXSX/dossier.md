# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T192928Z-6ac8/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md

	1	# Login App MVC Refactor — Design
	2	
	3	## Goal
	4	
	5	Split the browser login app (`app.js`) into separate model, view, and controller
	6	modules. Pure refactor: the page and its console output behave exactly as
	7	before. The Node greet script in `src/` is out of scope and stays untouched.
	8	
	9	## Current state
	10	
	11	`app.js` holds `API_ENDPOINT`, a stub `login()`, `validateForm()`, and a DOM
	12	submit handler in one file. `index.html` loads it as a classic `<script>`.
	13	There are no tests and no build tooling.
	14	
	15	## Architecture
	16	
	17	Plain ES modules, no build step, no new dependencies. Layers are factory
	18	functions with dependencies passed in, so tests can substitute fakes.
	19	
	20	### Files
	21	
	22	| File | Responsibility |
	23	|------|----------------|
	24	| `js/model.js` | `API_ENDPOINT`, `validateForm(formData)`, `login(username, password)`. Pure: no DOM, no console. |
	25	| `js/view.js` | `createLoginView(doc)` → `{ getCredentials(), onSubmit(handler) }`. The only module that touches the DOM. |
	26	| `js/controller.js` | `createLoginController({ model, view, logger = console })`. Wires submit → validate → login → log. |
	27	| `js/main.js` | Entry point: `createLoginController({ model, view: createLoginView(document) })`. |
	28	| `js/package.json` | `{ "type": "module" }` so Node loads `js/*.js` as ES modules; `src/` stays CommonJS. |
	29	| `index.html` | Script tag becomes `<script type="module" src="js/main.js"></script>`. Markup otherwise unchanged. |
	30	| `app.js` | Deleted. |
	31	
	32	### Model contract
	33	
	34	- `validateForm({ username, password })` returns `{ valid: false, error: "Missing required fields" }` when either field is falsy, otherwise `{ valid: true }`.
	35	- `login(username, password)` returns `{ success: true, user: username }`. It remains a stub; it does not call `API_ENDPOINT`.
	36	- `API_ENDPOINT` is exported with the value `"https://api.example.com/login"`.
	37	
	38	### View contract
	39	
	40	- `createLoginView(doc)` looks up `#login-form`, `#username`, `#password` in `doc`.
	41	- `getCredentials()` returns `{ username, password }` from the inputs' current `.value`.
	42	- `onSubmit(handler)` adds a `submit` listener on the form that calls `event.preventDefault()` and then `handler()` with no arguments.
	43	
	44	### Controller flow
	45	
	46	On submit, the controller:
	47	
	48	1. Reads `view.getCredentials()`.
	49	2. Calls `model.validateForm(credentials)`.
	50	3. If valid: `logger.log("Logging in:", username)`, then `result = model.login(username, password)`, then `logger.log("Login result:", result)`.
	51	4. If invalid: `logger.error("Validation error:", validation.error)`; `login` is not called.
	52	
	53	This order and these arguments reproduce the current console output exactly
	54	(the `Logging in:` line moves from the model into the controller).
	55	
	56	### Error handling
	57	
	58	No new error handling. If the expected elements are missing, `createLoginView`
	59	throws on first property access, the same failure as today's `app.js`.
	60	
	61	## Testing
	62	
	63	- Runner: Node's built-in `node --test`. Root `package.json` gains `"scripts": { "test": "node --test test/" }`.
	64	- `test/model.test.mjs`: `validateForm` with missing username, missing password, both present; `login` return value.
	65	- `test/controller.test.mjs`: fake view (captures the submit handler, returns fixed credentials) and fake logger (records calls). Cases: valid submit logs `Logging in:` then `Login result:` with the model's result; invalid submit logs `Validation error:` and never calls `login` (spy model).
	66	- The view is verified manually: serve the repo over HTTP (e.g. `npx serve .`), submit the form empty and filled, and confirm the console lines match the pre-refactor output.
	67	
	68	## Decisions
	69	
	70	- **Login app only:** the MVC split covers `app.js`/`index.html`. Folding in `src/` was rejected because it has no UI to separate.
	71	- **Native ES modules:** chosen over classic globals-sharing scripts (boundaries only by convention) and a bundler (adds a dependency and build step). Cost: the page must be served over HTTP; `file://` no longer works.
	72	- **Behavior unchanged:** console-only output preserved. Rendering messages into the page was rejected to keep this a verifiable pure refactor.
	73	- **Factory functions with injected dependencies:** chosen over ES classes (adds `this`/`new` for no gain) and an event bus (over-built for one form).
	74	- **Model is side-effect free:** the `Logging in:` log moves to the controller, keeping console output identical while keeping the model pure.
	75	- **`js/package.json` with `"type": "module"`:** chosen over a root-level `"type": "module"`, which would break the CommonJS `src/` script.
	76	- **`node --test` tests for model and controller:** chosen over no tests; no dependencies required. The view is left to manual verification since it needs a DOM.
	77	
	78	## Out of scope
	79	
	80	- `src/index.js`, `src/utils.js`.
	81	- Real API calls, on-page messages, styling.
	82	- README gains one line on serving the page and running tests; nothing else.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T192928Z-6ac8/home/.cache/hyperpowers/codex-review/6274ae559d17e946230475bdca41e61f63556081/run-F40nTXSX/approved-design.md

	1	# Approved design context (user answers, 2026-12-09)
	2	- Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	3	- Scope: login app only (app.js/index.html); src/ untouched.
	4	- Module loading: native ES modules (accepting the HTTP-serving requirement).
	5	- Behavior: no visible change; console-only output preserved.
	6	- Tests: Node built-in test runner for model and controller.
	7	- User approved the in-chat design (factory functions, js/ layout, js/package.json type:module) with "looks good, go ahead".


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
