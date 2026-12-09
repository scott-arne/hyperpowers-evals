# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T204644Z-efc3/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

	1	# MVC Refactor of the Login Webapp — Design
	2	
	3	## Goal
	4	
	5	Split the single-file login webapp (`app.js`) into separate model, view, and
	6	controller modules with no change in user-visible behavior, and add unit tests
	7	that prove it.
	8	
	9	## Current State
	10	
	11	- `index.html` loads `app.js` with a classic `<script>` tag. No build step.
	12	- `app.js` mixes three concerns: `login()` and `validateForm()` (logic), and a
	13	  `submit` listener that reads DOM fields and logs results to the console.
	14	- `src/index.js` and `src/utils.js` are an unrelated Node "hello world"
	15	  (CommonJS, `require`). They are out of scope and stay untouched.
	16	- No tests exist.
	17	
	18	## Global Constraints
	19	
	20	- Pure refactor: console output, its text, and its order are identical to today
	21	  for every input.
	22	- No new runtime or dev dependencies. Tests use Node's built-in `node:test` and
	23	  `node:assert`.
	24	- `src/` and its CommonJS module format keep working (`node src/index.js` still
	25	  prints `Hello, world!`).
	26	
	27	## Architecture
	28	
	29	`app.js` is deleted. A new `app/` directory holds:
	30	
	31	| File | Responsibility | Depends on |
	32	|---|---|---|
	33	| `app/package.json` | `{"type": "module"}` so Node treats `app/*.js` as ESM | — |
	34	| `app/model.js` | `API_ENDPOINT`, `validateForm(formData)`, `login(username, password)` | nothing |
	35	| `app/view.js` | `createLoginView(doc = document)` — all DOM and console access | DOM |
	36	| `app/controller.js` | `createLoginController({ model, view })` — wires view events to model | model + view interfaces |
	37	| `app/main.js` | Entry point: `createLoginController({ model, view: createLoginView() })` | all three |
	38	
	39	`index.html` changes its script tag to
	40	`<script type="module" src="app/main.js"></script>`.
	41	
	42	### Model (`app/model.js`)
	43	
	44	Named exports, no side effects, no DOM, no console:
	45	
	46	- `API_ENDPOINT` — `"https://api.example.com/login"` (unchanged).
	47	- `validateForm({ username, password })` — returns
	48	  `{ valid: false, error: "Missing required fields" }` if either is falsy,
	49	  otherwise `{ valid: true }`. Unchanged.
	50	- `login(username, password)` — stub returning `{ success: true, user: username }`.
	51	  The `console.log("Logging in:", username)` it used to contain moves to the view.
	52	
	53	### View (`app/view.js`)
	54	
	55	`createLoginView(doc = document)` looks up `#login-form`, `#username`, and
	56	`#password` via `doc.getElementById` once at creation, and returns:
	57	
	58	- `getCredentials()` → `{ username, password }` from the inputs' `.value`.
	59	- `onSubmit(handler)` — adds a `submit` listener on the form that calls
	60	  `event.preventDefault()` then `handler()`.
	61	- `showLoggingIn(username)` → `console.log("Logging in:", username)`.
	62	- `showLoginResult(result)` → `console.log("Login result:", result)`.
	63	- `showValidationError(error)` → `console.error("Validation error:", error)`.
	64	
	65	The default parameter means `document` is only touched when no `doc` is passed,
	66	so tests can import the module in Node.
	67	
	68	### Controller (`app/controller.js`)
	69	
	70	`createLoginController({ model, view })` calls `view.onSubmit(handleSubmit)`.
	71	`handleSubmit`:
	72	
	73	1. `const { username, password } = view.getCredentials()`
	74	2. `const validation = model.validateForm({ username, password })`
	75	3. If valid: `view.showLoggingIn(username)`, then
	76	   `view.showLoginResult(model.login(username, password))`.
	77	4. Else: `view.showValidationError(validation.error)`.
	78	
	79	The controller touches neither the DOM nor the console. It returns
	80	`{ handleSubmit }` so tests can trigger it directly.
	81	
	82	### Data Flow
	83	
	84	form submit → view (`preventDefault`) → controller `handleSubmit` → view
	85	`getCredentials` → model `validateForm` → model `login` or nothing → view
	86	`show*` → console.
	87	
	88	Console output order for a valid submit stays `Logging in: <user>`, then
	89	`Login result: {...}`, the same as today.
	90	
	91	## Error Handling
	92	
	93	The only error path is validation failure, which surfaces as before through
	94	`console.error`. If a required element is missing from the page, the view
	95	throws on `onSubmit` the same way `app.js` threw on `addEventListener` today.
	96	No new handling is added.
	97	
	98	## Testing
	99	
	100	- `package.json` gains `"scripts": { "test": "node --test test/" }`.
	101	- `test/model.test.js` — `validateForm` with missing username, missing password,
	102	  both present; `login` returns `{ success: true, user }`; `API_ENDPOINT` value.
	103	- `test/controller.test.js` — real model plus a fake view that records calls.
	104	  Valid credentials produce `showLoggingIn` then `showLoginResult` with the login
	105	  result. Missing fields produce exactly one `showValidationError("Missing required
	106	  fields")` and no login calls.
	107	- `test/view.test.js` — a minimal fake `doc` whose `getElementById` returns
	108	  stub elements. Checks that `getCredentials` reads `.value`, and that the
	109	  `onSubmit` listener calls `preventDefault` and then the handler. The `show*`
	110	  methods are checked by temporarily replacing `console.log` and `console.error`.
	111	- Test files are ESM with `.js` extensions. `test/package.json` contains
	112	  `{"type": "module"}`, matching `app/`.
	113	- Manual check: serve the repo root over http (e.g. `npx serve .`), submit the
	114	  form empty and filled in, and confirm the console output matches the previous
	115	  behavior.
	116	
	117	## Documentation
	118	
	119	`README.md` gains a short section: run the webapp with any static server
	120	(ES modules don't load from `file://`), and run tests with `npm test`.
	121	
	122	## Decisions
	123	
	124	- **Native ES modules, no bundler.** Chosen over classic multi-script globals
	125	  (module boundaries would be convention only) and over a bundler (adds a
	126	  dependency and build step to a ~30-line app). Cost: the page must be served
	127	  over http.
	128	- **Pure refactor, no on-page messages.** Chosen over adding visible UI
	129	  feedback, so behavior stays verifiable as unchanged. The view owns all output,
	130	  so on-page messages later are a one-file change.
	131	- **Nested `package.json` files with `"type": "module"` in `app/` and `test/`.**
	132	  Chosen over setting `"type": "module"` at the root, which would break
	133	  `src/index.js`'s `require`, and over `.mjs` extensions, which some static
	134	  servers serve with the wrong MIME type.
	135	- **Directory named `app/`.** `src/` is already taken by the unrelated Node
	136	  script, which stays untouched.
	137	- **View exposes callbacks (`onSubmit`); the controller never touches the DOM.**
	138	  Chosen over a controller that binds DOM events itself, so the controller
	139	  is testable in Node with a fake view.
	140	- **Factory functions, not classes.** Matches the existing plain-function style.
	141	- **The `"Logging in:"` log moves from model to view (`showLoggingIn`).** Keeps
	142	  the model free of side effects while preserving output text and order.
	143	- **Unit tests with `node:test`, no jsdom.** Zero dependencies. The view is
	144	  thin enough that a hand-rolled fake `document` covers it.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T204644Z-efc3/home/.cache/hyperpowers/codex-review/360885c4fed856c7797cfb320319877bba1af975/run-8EHk5KuR/approved-design.md

	1	# Approved design context
	2	
	3	User request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User-approved answers to clarifying questions:
	6	- Module loading: native ES modules (index.html uses <script type="module">), no bundler.
	7	- Tests: yes, using Node's built-in node:test, no dependencies.
	8	- Behavior: pure refactor; console-only output unchanged, no on-page messages.
	9	- Scope: src/index.js and src/utils.js (unrelated CommonJS Node hello-world) are left untouched.
	10	
	11	The user approved the in-chat design: app/model.js, app/view.js (createLoginView(doc = document) with callbacks), app/controller.js (createLoginController({model, view})), app/main.js; app/package.json {"type":"module"}; test/ with node:test; npm test script; the "Logging in:" log moves from the model to the view; factory functions, not classes.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
