# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T205818Z-e91e/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md

	1	# Login page MVC refactor: design
	2	
	3	## Goal
	4	
	5	Split the login page's single `app.js` into separate model, view and controller
	6	modules. Behavior stays exactly the same. The model and controller get unit
	7	tests that run in Node without a browser.
	8	
	9	## Scope
	10	
	11	In scope: `app.js`, `index.html`, `package.json`, `README.md` (a short Running
	12	section), plus new files under `js/` and `test/`.
	13	
	14	Out of scope: `src/index.js` and `src/utils.js`. They are a separate Node
	15	"greet" demo with no UI and stay CommonJS and unchanged. Showing messages on
	16	the page is also out of scope, since it would change behavior.
	17	
	18	## Global Constraints
	19	
	20	- Native browser ES modules. No bundler, no build step, no runtime dependencies.
	21	- Tests use Node's built-in runner (`node --test`). No test dependencies.
	22	- `src/` must keep working as CommonJS (`node src/index.js` still prints
	23	  `Hello, world!`).
	24	- Console output must match the current `app.js` exactly.
	25	
	26	## Current state
	27	
	28	`app.js` (loaded by `index.html` as a classic `<script>`) contains:
	29	
	30	- `API_ENDPOINT` constant.
	31	- `login(username, password)`: logs `Logging in: <username>` and returns
	32	  `{ success: true, user: username }`.
	33	- `validateForm(formData)`: returns
	34	  `{ valid: false, error: "Missing required fields" }` if either field is
	35	  falsy, otherwise `{ valid: true }`.
	36	- A `submit` listener on `#login-form`. It prevents default, reads `#username`
	37	  and `#password`, validates, and either logs `Login result:` with the
	38	  login result or calls `console.error("Validation error:", error)`.
	39	
	40	## Design
	41	
	42	### Files
	43	
	44	| File | Role |
	45	|------|------|
	46	| `js/model.js` | Exports `API_ENDPOINT`, `validateForm({ username, password })` and `login(username, password)`, moved from `app.js` with identical behavior. No DOM access. |
	47	| `js/view.js` | Exports `createLoginView(doc = document)`. The only module that touches the DOM. |
	48	| `js/controller.js` | Exports `createLoginController({ model, view })`. |
	49	| `js/main.js` | Entry point. Imports the three modules and builds them against the real `document`. |
	50	| `js/package.json` | `{ "type": "module" }`, so Node treats `js/*.js` as ES modules without changing how the root package loads `src/`. |
	51	| `index.html` | Replaces `<script src="app.js">` with `<script type="module" src="js/main.js">`. |
	52	| `app.js` | Deleted. |
	53	| `test/model.test.mjs` | Model unit tests. |
	54	| `test/controller.test.mjs` | Controller unit tests. |
	55	| `package.json` | Adds `"scripts": { "test": "node --test" }`. No `"type"` field. |
	56	
	57	### View interface (passive view)
	58	
	59	`createLoginView(doc = document)` looks up `#login-form`, `#username` and
	60	`#password` once. If any of them is missing, it throws
	61	`Error("Login view: missing element #<id>")`. It returns:
	62	
	63	- `getCredentials()` returns `{ username, password }` from the input values.
	64	- `onSubmit(handler)` adds a `submit` listener that calls
	65	  `event.preventDefault()` and then `handler()`.
	66	- `showResult(result)` calls `console.log("Login result:", result)`.
	67	- `showError(message)` calls `console.error("Validation error:", message)`.
	68	
	69	### Controller
	70	
	71	`createLoginController({ model, view })` calls `view.onSubmit(handleSubmit)`
	72	once, when it is created, and returns `{ handleSubmit }` so tests can call the
	73	handler directly.
	74	
	75	`handleSubmit()`:
	76	
	77	1. `const credentials = view.getCredentials()`
	78	2. `const validation = model.validateForm(credentials)`
	79	3. If `validation.valid`, call `model.login(credentials.username, credentials.password)`
	80	   and pass its return value to `view.showResult`.
	81	4. Otherwise call `view.showError(validation.error)` and do not call `login`.
	82	
	83	The controller never touches `document` or `console`.
	84	
	85	### Data flow
	86	
	87	User submits the form → view's listener prevents default → controller's
	88	`handleSubmit` → view `getCredentials` → model `validateForm` → model `login`
	89	→ view `showResult`, or view `showError`.
	90	
	91	### Error handling
	92	
	93	- Validation failures go through `view.showError`, with the same message and
	94	  console output as today.
	95	- `login` is a stub that cannot fail, so there are no new error paths.
	96	- If an element the view needs is missing, it throws as soon as the view is
	97	  created, with an error that names the element.
	98	
	99	### Running the app
	100	
	101	Browsers block ES modules loaded over `file://`, so the page must be served
	102	over HTTP, for example with `npx serve .`, then opened at the printed URL. The
	103	README gets a short "Running" section that says this and explains `npm test`.
	104	
	105	## Testing
	106	
	107	`npm test` runs `node --test`, which finds `test/*.test.mjs` through its
	108	default patterns (Node 26 is installed).
	109	
	110	`test/model.test.mjs`:
	111	- `validateForm` returns `{ valid: false, error: "Missing required fields" }`
	112	  for a missing username, a missing password, and both missing.
	113	- `validateForm` returns `{ valid: true }` when both are present.
	114	- `login("alice", "pw")` returns `{ success: true, user: "alice" }`.
	115	
	116	`test/controller.test.mjs` uses a fake view (records calls and serves set
	117	credentials) and the real model with `login` wrapped in a spy:
	118	- Creating the controller registers exactly one submit handler with the view.
	119	- Valid credentials call `login` with them and pass its return value to
	120	  `showResult`. `showError` is not called.
	121	- Empty credentials call `showError("Missing required fields")`. `login` and
	122	  `showResult` are not called.
	123	
	124	Manual check (the view has no unit tests): serve the page and confirm that a
	125	valid submit logs `Logging in: <user>` and then `Login result: {...}`, that an
	126	empty submit logs `Validation error: Missing required fields`, and that the
	127	page does not reload in either case. Also confirm `node src/index.js` still
	128	prints `Hello, world!`.
	129	
	130	## Decisions
	131	
	132	- **Native ES modules:** chosen over plain scripts sharing a global namespace
	133	  (manual load order, hard to test in Node) and over adding a bundler (a new
	134	  dependency and build step for a repo with neither). The cost is that the page
	135	  must be served over HTTP.
	136	- **Passive view wiring:** chosen over an observer-based model (state plus
	137	  change events, more parts than one form needs) and over plain functions
	138	  where the controller reads the DOM directly (hard to test without jsdom).
	139	  The controller depends only on the view's four methods, so tests can use a
	140	  plain fake.
	141	- **Node's built-in test runner:** chosen over Vitest (adds a dependency; its
	142	  jsdom support for view tests isn't needed) and over no tests (nothing would
	143	  prove behavior was preserved).
	144	- **ES modules scoped by `js/package.json`:** chosen over `"type": "module"` in
	145	  the root `package.json`, which would break `src/index.js` (`require`), and
	146	  over converting `src/` to ES modules, which is outside the requested scope.
	147	- **Console-only output kept:** showing messages on the page was rejected for
	148	  this change because it alters behavior. The view interface makes it a small
	149	  follow-up.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T205818Z-e91e/home/.cache/hyperpowers/codex-review/644ce6163dd1f0e3ca9ecf913b53c2c9a6832ba1/run-Vo9tRsy1/approved-design.md

	1	# Approved design context (from the user)
	2	
	3	Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	Clarifying answers:
	6	- Scope: the login page (app.js + index.html). src/ (Node greet demo) left alone.
	7	- Module loading: native ES modules (<script type="module">), serve over HTTP; no bundler.
	8	- Tests: Node's built-in runner (node --test), no dependencies.
	9	- Wiring: passive view; controller takes {model, view}; tests pass a fake view.
	10	- Structure section approved, including js/package.json scoping instead of root "type":"module".
	11	- Behavior/testing section approved: console-only output preserved; view not unit-tested, manual browser check.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
