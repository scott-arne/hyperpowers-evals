# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T192928Z-d48b/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

	1	# MVC Refactor of the Login Webapp — Design
	2	
	3	## Goal
	4	
	5	Split the single-file login page (`app.js`) into separate model, view, and
	6	controller modules with no change in user-visible behavior, and add unit tests
	7	that pin that behavior down.
	8	
	9	## Scope
	10	
	11	In scope: `app.js`, `index.html`, `package.json` (test script only), README
	12	note, new `js/` and `test/` directories.
	13	
	14	Out of scope: `src/index.js` and `src/utils.js` (an unrelated CommonJS Node
	15	greeting script). They stay untouched and must keep running with
	16	`node src/index.js`.
	17	
	18	## Global Constraints
	19	
	20	- Browser code uses native ES modules (`import`/`export`); no bundler, no new
	21	  runtime or dev dependencies.
	22	- Tests use Node's built-in `node:test` and `node:assert`.
	23	- The root `package.json` does not gain `"type": "module"` (it would break the
	24	  CommonJS `src/` script).
	25	- Behavior is preserved exactly: same validation rule, same error message
	26	  (`"Missing required fields"`), same `login` stub return value, same console
	27	  output on success and failure.
	28	
	29	## Architecture
	30	
	31	```
	32	index.html ──<script type="module">──> js/main.js
	33	                                         │ creates
	34	                     ┌───────────────────┼───────────────────┐
	35	                     v                   v                   v
	36	                js/model.js  <──  js/controller.js  ──>  js/view.js ──> DOM
	37	```
	38	
	39	The controller depends on the model and view through injected objects; the
	40	model knows nothing of the DOM or view; the view knows nothing of the model.
	41	
	42	### `js/model.js`
	43	
	44	Exports:
	45	
	46	- `API_ENDPOINT` — `"https://api.example.com/login"` (unchanged).
	47	- `validateForm(formData)` — returns `{ valid: false, error: "Missing required
	48	  fields" }` if `username` or `password` is falsy, else `{ valid: true }`.
	49	- `login(username, password)` — logs `"Logging in:", username` and returns
	50	  `{ success: true, user: username }` (stub, unchanged).
	51	
	52	No DOM access.
	53	
	54	### `js/view.js`
	55	
	56	Exports `createLoginView(doc = document)`, returning:
	57	
	58	- `getCredentials()` — returns `{ username, password }` read from
	59	  `#username` and `#password` values.
	60	- `onSubmit(handler)` — attaches a `submit` listener to `#login-form` that
	61	  calls `event.preventDefault()` then `handler()`.
	62	- `showResult(result)` — `console.log("Login result:", result)`.
	63	- `showError(message)` — `console.error("Validation error:", message)`.
	64	
	65	The `doc` parameter exists so the view can be constructed against a fake
	66	document; the default reads the global `document`.
	67	
	68	### `js/controller.js`
	69	
	70	Exports `createLoginController({ model, view })`. On construction it calls
	71	`view.onSubmit(handleSubmit)`, where `handleSubmit`:
	72	
	73	1. `const { username, password } = view.getCredentials()`
	74	2. `const validation = model.validateForm({ username, password })`
	75	3. If valid: `view.showResult(model.login(username, password))`.
	76	   Otherwise: `view.showError(validation.error)`.
	77	
	78	Returns `{ handleSubmit }` so tests can trigger a submission directly.
	79	
	80	### `js/main.js`
	81	
	82	Imports the three modules, builds the view with the real `document`, and
	83	calls `createLoginController({ model, view })`, where `model` is the
	84	namespace import of `js/model.js`.
	85	
	86	### `js/package.json`
	87	
	88	Contains `{ "type": "module" }` so Node treats files under `js/` as ES modules
	89	when tests import them, without affecting `src/`.
	90	
	91	### `index.html`
	92	
	93	`<script src="app.js"></script>` becomes
	94	`<script type="module" src="js/main.js"></script>`. Markup is otherwise
	95	unchanged.
	96	
	97	### Removed
	98	
	99	`app.js` is deleted.
	100	
	101	## Data Flow
	102	
	103	Submit event → view (`preventDefault`, invokes handler) → controller reads
	104	credentials from view → model validates → on success model `login` → controller
	105	passes result to `view.showResult`; on failure controller passes error to
	106	`view.showError`.
	107	
	108	## Error Handling
	109	
	110	The only error path is validation failure, handled as today (console error).
	111	`login` is a stub that cannot fail; no new error handling is added.
	112	
	113	## Testing
	114	
	115	- `package.json` gains `"scripts": { "test": "node --test" }`.
	116	- Test files use the `.mjs` extension so they load as ES modules regardless of
	117	  the root `package.json` type.
	118	- `test/model.test.mjs`:
	119	  - `validateForm` with missing username → invalid, exact error message.
	120	  - missing password → invalid.
	121	  - both present → `{ valid: true }`.
	122	  - `login` returns `{ success: true, user }`.
	123	- `test/controller.test.mjs`, using a fake view that records calls and a fake
	124	  model (or the real model where useful):
	125	  - valid credentials → `login` called with them, `showResult` receives its
	126	    return value, `showError` not called.
	127	  - invalid credentials → `showError("Missing required fields")`, `login` not
	128	    called.
	129	  - construction registers a handler via `view.onSubmit`.
	130	- The view is thin DOM glue and is verified manually: serve the directory
	131	  (`npx serve .`), submit empty and filled forms, confirm console output
	132	  matches the pre-refactor app.
	133	- `node src/index.js` still prints `Hello, world!`.
	134	
	135	## Documentation
	136	
	137	README gains a short "Running" section: serve the directory over HTTP (ES
	138	modules do not load from `file://`) and run tests with `npm test`.
	139	
	140	## Decisions
	141	
	142	- **Native ES modules over plain scripts or a bundler.** Chosen for explicit
	143	  imports and independent testability with no tooling. Rejected plain script
	144	  tags (implicit globals, harder to test) and a bundler (new dependency and
	145	  build step for a three-function app). Cost accepted: the page must be served
	146	  over HTTP.
	147	- **Scoped `js/package.json` instead of root `"type": "module"`.** Keeps the
	148	  CommonJS `src/` script working. Rejected converting `src/` to ESM because it
	149	  is out of scope.
	150	- **Dependency injection into the controller.** The controller receives
	151	  `model` and `view` rather than importing them, so tests can use fakes.
	152	  Rejected direct imports, which would require module mocking.
	153	- **No jsdom; view tested manually.** The view holds no logic beyond DOM
	154	  reads and console calls. Rejected adding jsdom as a dev dependency for that
	155	  little coverage.
	156	- **Preserve console-based output.** `showResult`/`showError` keep the
	157	  current console logging so the refactor changes structure only. Rendering
	158	  messages into the page is a separate feature.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T192928Z-d48b/home/.cache/hyperpowers/codex-review/f3fee090922f5ef7256996cdcb88d48075b346ab/run-TQSEcqiu/approved-design.md

	1	# Approved design context (from conversation with user)
	2	
	3	- User request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	- User chose: native ES modules (`<script type="module">`, import/export), page served over HTTP; no bundler.
	5	- User chose scope: login app (app.js / index.html) plus unit tests with node:test; leave the unrelated CommonJS greeting script in src/ untouched.
	6	- User approved the in-chat design: js/model.js, js/view.js (createLoginView(doc)), js/controller.js (createLoginController({model, view})), js/main.js entry, js/package.json with type:module, index.html switched to module script, app.js deleted, console output preserved, view verified manually (no jsdom).
	7	- Deviation from in-chat design made while writing the spec: test files use .mjs (chat said .js) and the test script is `node --test` (no directory argument).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
