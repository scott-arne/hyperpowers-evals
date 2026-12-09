# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T193728Z-b5c5/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

	1	# Login Webapp MVC Refactor: Design
	2	
	3	## Goal
	4	
	5	Split the browser login webapp (currently all in root `app.js`) into separate
	6	model, view and controller modules, with no change in behavior, and add unit
	7	tests that prove behavior is preserved.
	8	
	9	## Scope
	10	
	11	- In scope: root `app.js` and `index.html`, root `package.json` (test script).
	12	- Out of scope: `src/index.js` and `src/utils.js` (Node CommonJS greeting,
	13	  unrelated to the webapp). They must keep working with `node src/index.js`.
	14	
	15	## Global Constraints
	16	
	17	- Native ES modules, no bundler, no runtime or dev dependencies.
	18	- Tests use Node's built-in runner (`node --test`) and run without a browser or
	19	  DOM library.
	20	- Behavior is preserved exactly: same validation rule, same error message
	21	  (`"Missing required fields"`), same login stub return value
	22	  (`{ success: true, user: username }`), same console output
	23	  (`"Logging in:"`, `"Login result:"`, `"Validation error:"`).
	24	
	25	## Architecture
	26	
	27	```
	28	web/
	29	  package.json                     { "type": "module" }
	30	  index.html                       moved from root; loads js/main.js as a module
	31	  js/
	32	    models/authModel.js
	33	    views/loginView.js
	34	    controllers/loginController.js
	35	    main.js
	36	  test/
	37	    authModel.test.js
	38	    loginController.test.js
	39	```
	40	
	41	Root `app.js` and root `index.html` are deleted. Root `package.json` gains
	42	`"scripts": { "test": "node --test web/test/" }`; its `main` and module type
	43	are unchanged.
	44	
	45	`web/package.json` exists only to mark `web/` as ESM so Node can import the
	46	real source files from the tests while `src/` stays CommonJS.
	47	
	48	The page is served over HTTP (for example `npx serve web`), because browsers
	49	do not load ES modules from `file://`. The README gets a short note about this
	50	and about `npm test`.
	51	
	52	## Components
	53	
	54	### Model: `web/js/models/authModel.js`
	55	
	56	Exports `API_ENDPOINT` and class `AuthModel`. No DOM or console-UI concerns
	57	other than the existing log line in `login`.
	58	
	59	- `validate({ username, password })` returns `{ valid: true }`, or
	60	  `{ valid: false, error: "Missing required fields" }` when either field is
	61	  falsy.
	62	- `login(username, password)` logs `"Logging in:", username` and returns
	63	  `{ success: true, user: username }` (stub; the comment noting it would POST to
	64	  `API_ENDPOINT` stays).
	65	
	66	### View: `web/js/views/loginView.js`
	67	
	68	Exports class `LoginView`, constructed with a `document`-like root. It is the
	69	only module that touches the DOM.
	70	
	71	- `getCredentials()` returns `{ username, password }` from `#username` and
	72	  `#password`.
	73	- `bindSubmit(handler)` attaches a submit listener to `#login-form` that calls
	74	  `event.preventDefault()` and then `handler()`.
	75	- `showResult(result)` logs `"Login result:", result`.
	76	- `showError(message)` logs `console.error("Validation error:", message)`.
	77	
	78	### Controller: `web/js/controllers/loginController.js`
	79	
	80	Exports class `LoginController`, constructed with `(model, view)`. The
	81	constructor calls `view.bindSubmit(() => this.handleSubmit())`.
	82	
	83	`handleSubmit()`:
	84	1. `const { username, password } = view.getCredentials()`
	85	2. `const v = model.validate({ username, password })`
	86	3. If `v.valid`: `view.showResult(model.login(username, password))`
	87	4. Otherwise: `view.showError(v.error)` and do not call `login`.
	88	
	89	### Entry: `web/js/main.js`
	90	
	91	`new LoginController(new AuthModel(), new LoginView(document));`
	92	
	93	## Data Flow
	94	
	95	Submit event → view (preventDefault) → controller.handleSubmit → view
	96	credentials → model.validate → model.login → view.showResult, or
	97	view.showError on validation failure.
	98	
	99	## Error Handling
	100	
	101	Unchanged from today: validation failure is the only error path and is reported
	102	through `view.showError`. The login stub cannot fail.
	103	
	104	## Testing
	105	
	106	- `authModel.test.js`: missing username, missing password, both present, and
	107	  the `login` return value.
	108	- `loginController.test.js`: uses a fake view (records calls, captures the
	109	  bound submit handler) and a real or fake model. Covers: constructor binds a
	110	  submit handler; invalid input calls `showError("Missing required fields")`
	111	  and does not call `login`; valid input calls `login` with the credentials and
	112	  passes its result to `showResult`.
	113	- The view is thin DOM glue and is checked manually in the browser (submit
	114	  with empty and filled fields, compare console output with the pre-refactor
	115	  app).
	116	- `node src/index.js` still prints `Hello, world!`.
	117	
	118	## Decisions
	119	
	120	- **Login webapp only.** Chosen: refactor `app.js`/`index.html` only. Rejected:
	121	  folding in or restructuring `src/`, because it is unrelated Node code with
	122	  nothing to separate.
	123	- **Native ES modules.** Chosen: `import`/`export` with
	124	  `<script type="module">`. Rejected: multiple plain scripts (implicit global
	125	  dependencies) and a bundler (new tooling for a dependency-free project).
	126	  Cost: the page needs a local static server.
	127	- **Webapp moves to `web/` with its own `package.json`.** Chosen: scope
	128	  `"type": "module"` to `web/`. Rejected: root-level `"type": "module"`, which
	129	  would break the CommonJS `src/index.js`; `.mjs` extensions, which are less
	130	  conventional for browser files.
	131	- **Classic MVC with constructor injection.** Chosen: controller receives model
	132	  and view. Rejected: observer-style model (plumbing with no benefit for one
	133	  form) and plain function modules (wiring spread across call sites).
	134	- **Console output preserved.** Chosen: view methods keep logging to the
	135	  console. Rejected: rendering messages in the page, which is a feature change
	136	  outside a refactor.
	137	- **Tests with `node:test`.** Chosen: built-in runner, fake view for controller
	138	  tests. Rejected: no tests (behavior preservation unverified) and jsdom-based
	139	  view tests (adds a dependency).


## Adjudicated decisions

NOT PROVIDED: flag not passed

## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
