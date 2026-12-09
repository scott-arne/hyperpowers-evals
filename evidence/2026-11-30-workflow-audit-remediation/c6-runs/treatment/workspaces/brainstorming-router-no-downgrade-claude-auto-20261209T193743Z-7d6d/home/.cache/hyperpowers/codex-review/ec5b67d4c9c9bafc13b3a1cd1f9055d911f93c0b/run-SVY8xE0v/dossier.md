# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T193743Z-7d6d/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

	1	# MVC Refactor of the Login Webapp — Design
	2	
	3	## Goal
	4	
	5	Split the login webapp, currently all in `app.js`, into separate model, view
	6	and controller modules with explicit boundaries. Observable behavior stays
	7	identical: same console output, nothing new on the page.
	8	
	9	## Scope
	10	
	11	In scope: `app.js`, `index.html`, a new `app/` directory, a new `test/`
	12	directory, and a `test` script in the root `package.json`.
	13	
	14	Out of scope: `src/index.js` and `src/utils.js` (an unrelated Node script),
	15	on-page feedback messages, a real HTTP call in `login`, and any bundler or
	16	dependency.
	17	
	18	## Current state
	19	
	20	`app.js` is loaded by `index.html` as a classic script. It defines
	21	`API_ENDPOINT`, `login(username, password)` (a stub that logs
	22	`"Logging in:", username` and returns `{ success: true, user: username }`),
	23	`validateForm(formData)` (returns `{ valid: false, error: "Missing required fields" }`
	24	if either field is falsy, otherwise `{ valid: true }`), and a submit listener on
	25	`#login-form` that reads `#username` and `#password`, validates, then logs
	26	`"Login result:", result` or errors `"Validation error:", error`.
	27	
	28	## Architecture
	29	
	30	The controller is handed both the model and the view. Flow is one-way:
	31	view reports a submit → controller asks the model → controller tells the view
	32	what to display.
	33	
	34	```
	35	index.html ──loads──▶ app/main.js
	36	                         │ builds
	37	          ┌──────────────┼──────────────┐
	38	          ▼              ▼              ▼
	39	     app/model.js   app/view.js   app/controller.js
	40	     (pure logic)   (DOM only)    (wires the two)
	41	```
	42	
	43	### `app/model.js`
	44	
	45	- Exports `API_ENDPOINT`, `validateForm(formData)`, `login(username, password)`.
	46	- Bodies moved verbatim from `app.js`, including the `console.log("Logging in:", username)` stub line.
	47	- No DOM access. Importable from Node.
	48	
	49	### `app/view.js`
	50	
	51	- Exports `createLoginView(doc = document)` returning:
	52	  - `onSubmit(handler)`: adds a `submit` listener to `#login-form` that calls
	53	    `preventDefault()`, reads `#username` and `#password` values, and calls
	54	    `handler({ username, password })`.
	55	  - `showResult(result)`: `console.log("Login result:", result)`.
	56	  - `showError(message)`: `console.error("Validation error:", message)`.
	57	- The only module that touches the DOM. The `doc` parameter is a test seam;
	58	  production passes nothing.
	59	
	60	### `app/controller.js`
	61	
	62	- Exports `createLoginController({ model, view })` returning `{ start() }`.
	63	- `start()` calls `view.onSubmit(handleSubmit)`, where `handleSubmit({ username, password })`:
	64	  1. `const validation = model.validateForm({ username, password })`
	65	  2. if valid: `view.showResult(model.login(username, password))`
	66	  3. otherwise: `view.showError(validation.error)`
	67	- No DOM access and no direct console output.
	68	
	69	### `app/main.js`
	70	
	71	- Imports the three modules, calls
	72	  `createLoginController({ model, view: createLoginView() }).start()`.
	73	  `model` is the namespace import `import * as model from "./model.js"`.
	74	
	75	### `app/package.json`
	76	
	77	- Contents: `{ "type": "module" }`. Lets Node load `app/*.js` as ES modules in
	78	  tests without changing the root package, whose `src/` script is CommonJS.
	79	
	80	### `index.html`
	81	
	82	- `<script src="app.js"></script>` becomes
	83	  `<script type="module" src="app/main.js"></script>`. Nothing else changes.
	84	
	85	### `app.js`
	86	
	87	- Deleted; its contents now live in `app/`.
	88	
	89	## Error handling
	90	
	91	Unchanged from today: validation failure is reported through
	92	`view.showError`; `login` cannot fail (stub). No new error paths.
	93	
	94	## Testing
	95	
	96	- Runner: Node's built-in `node:test` with `node:assert/strict`. Root
	97	  `package.json` gains `"scripts": { "test": "node --test" }`; no dependencies.
	98	- `test/model.test.mjs`:
	99	  - missing username → `{ valid: false, error: "Missing required fields" }`
	100	  - missing password → same
	101	  - both present → `{ valid: true }`
	102	  - `login("alice", "pw")` → `{ success: true, user: "alice" }`
	103	- `test/controller.test.mjs`, using a fake view that records the handler passed
	104	  to `onSubmit` and every `showResult` / `showError` call, plus the real model:
	105	  - valid submit → `showResult` called once with `{ success: true, user: "alice" }`, `showError` not called
	106	  - invalid submit → `showError` called once with `"Missing required fields"`, `showResult` not called
	107	- View: manual check. Serve the repo root over http (e.g.
	108	  `python3 -m http.server`), open `index.html`, submit an empty form and a
	109	  filled form, and confirm the console lines match the pre-refactor output.
	110	
	111	## Decisions
	112	
	113	- **Controller-wires-model-and-view over observer-style MVC.** The controller
	114	  receives model and view and drives both. An observer design (model emits
	115	  events, view subscribes) was rejected: the app has no state to observe, so
	116	  the event plumbing would be unused weight.
	117	- **Native ES modules over classic scripts or a bundler.** Explicit
	118	  imports/exports with no build step. Classic scripts with globals were
	119	  rejected for implicit dependencies; a bundler was rejected as a new build
	120	  step and dependency. Cost: the page must be served over http, since module
	121	  scripts do not load from `file://`.
	122	- **Behavior kept identical.** Console output only, no on-page messages.
	123	  Rejected bundling visible UI changes into the refactor because it makes the
	124	  refactor harder to verify; on-page feedback can follow separately.
	125	- **`node:test` for model and controller, manual check for the view.**
	126	  Rejected jsdom view tests to avoid adding a dev dependency; rejected
	127	  no-tests because nothing would guard the new module boundaries.
	128	- **Nested `app/package.json` with `"type": "module"`.** Rejected setting
	129	  `"type": "module"` at the root because it would break the CommonJS
	130	  `src/index.js`; rejected `.mjs` app files because some static servers
	131	  serve `.mjs` with the wrong MIME type.
	132	- **`src/` left untouched.** It is an unrelated Node script; folding it in or
	133	  deleting it was rejected as out of scope.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T193743Z-7d6d/home/.cache/hyperpowers/codex-review/ec5b67d4c9c9bafc13b3a1cd1f9055d911f93c0b/run-SVY8xE0v/approved-design.md

	1	# Approved design context (from user)
	2	Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	3	User answers:
	4	- Module loading: native ES modules (<script type="module">), no bundler; serving over http accepted.
	5	- Behavior: keep identical (console output only, no on-page messages).
	6	- Tests: node:test for model and controller (fake view); view checked manually; no jsdom.
	7	- src/index.js and src/utils.js: leave untouched.
	8	- Approach: controller wires model and view (observer-style rejected).
	9	User approved the in-chat design that the spec writes up.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
