# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T194750Z-830e/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md

	1	# Login Webapp MVC Refactor — Design
	2	
	3	## Goal
	4	
	5	Split the browser login page (`app.js` + `index.html`) into separate model,
	6	view and controller modules without changing what the page does. Add unit
	7	tests for the model and controller.
	8	
	9	## Scope
	10	
	11	In scope: `app.js`, `index.html`, a new `login/` directory, the root
	12	`package.json` (test script only), and a one-line README note.
	13	
	14	Out of scope: `src/index.js` and `src/utils.js` (the Node greet script). They
	15	stay CommonJS and untouched. No new user-visible features: messages are not
	16	rendered on the page.
	17	
	18	## Current State
	19	
	20	`app.js` holds everything: the `API_ENDPOINT` constant, `validateForm`, a
	21	stubbed `login`, and a submit listener that reads the DOM, validates, calls
	22	`login`, and logs to the console. `index.html` loads it with a classic
	23	`<script src="app.js">`.
	24	
	25	## Architecture
	26	
	27	| File | Role |
	28	|---|---|
	29	| `login/model.js` | Exports `API_ENDPOINT`, `validateForm({ username, password })`, `login(username, password)`. Bodies moved from `app.js` unchanged, including `login`'s `console.log("Logging in:", username)`. No DOM access. |
	30	| `login/view.js` | Exports `createLoginView(doc)`. Returns `{ getCredentials(), onSubmit(handler) }`. `getCredentials()` returns `{ username, password }` read from `#username` and `#password`. `onSubmit(handler)` adds a `submit` listener on `#login-form` that calls `preventDefault()` and then `handler()`. The only module that touches the DOM. |
	31	| `login/controller.js` | Exports `createLoginController({ model, view, logger = console })`. Registers a submit handler with `view.onSubmit`. On submit: read credentials from the view, call `model.validateForm`; if valid, call `model.login` and `logger.log("Login result:", result)`; otherwise `logger.error("Validation error:", validation.error)`. |
	32	| `login/package.json` | `{ "type": "module" }` so Node loads `login/**/*.js` as ES modules while the root stays CommonJS. |
	33	| `app.js` | Bootstrap only: imports the three modules and calls `createLoginController({ model, view: createLoginView(document) })`. |
	34	| `index.html` | Script tag becomes `<script type="module" src="app.js"></script>`. Nothing else changes. |
	35	| `login/test/model.test.js`, `login/test/controller.test.js` | `node:test` + `node:assert/strict` unit tests. |
	36	| `package.json` | Adds `"scripts": { "test": "node --test login/test/" }`. |
	37	| `README.md` | Adds that the page must be served over HTTP, e.g. `npx serve .`. |
	38	
	39	The model is imported as a namespace (`import * as model from "./login/model.js"`)
	40	and passed to the controller. That way the tests can hand the controller a fake model.
	41	
	42	### Data flow
	43	
	44	User submits form → view's listener calls `preventDefault()` → controller
	45	handler → `view.getCredentials()` → `model.validateForm` → either
	46	`model.login` + `logger.log("Login result:", …)` or
	47	`logger.error("Validation error:", …)`.
	48	
	49	## Behavior
	50	
	51	Console output for each case must match today's exactly:
	52	
	53	- Empty or partial form: `console.error("Validation error:", "Missing required fields")`.
	54	- Filled form: `console.log("Logging in:", username)` then
	55	  `console.log("Login result:", { success: true, user: username })`.
	56	- The page never navigates on submit.
	57	
	58	The one operational change is that ES modules don't load over `file://`, so
	59	the page has to be served over HTTP.
	60	
	61	## Error Handling
	62	
	63	The same as today: validation failures are logged with `logger.error`.
	64	The login stub cannot fail. If `#login-form` is missing, `onSubmit`
	65	throws when called, just as today's `getElementById(...).addEventListener`
	66	does. No new handling is added.
	67	
	68	## Testing
	69	
	70	- **Model (`model.test.js`):** `validateForm` returns
	71	  `{ valid: false, error: "Missing required fields" }` for missing username,
	72	  missing password, and both missing. It returns `{ valid: true }` when both
	73	  are present. `login("alice", "pw")` returns `{ success: true, user: "alice" }`.
	74	- **Controller (`controller.test.js`):** uses a fake view (captures the
	75	  handler passed to `onSubmit`, returns canned credentials from
	76	  `getCredentials`) and a fake logger that records calls. Cases:
	77	  - Valid credentials → model `login` called with them, and
	78	    `logger.log("Login result:", result)` recorded. No error calls.
	79	  - Invalid credentials → `logger.error("Validation error:", "Missing required fields")`.
	80	    `login` not called. Uses a stub model that records calls.
	81	  - Wiring → the controller registers exactly one submit handler.
	82	- **View:** not unit-tested (Node has no DOM). Checked manually instead: serve
	83	  the page, submit it empty and then filled in, confirm that the console output
	84	  matches the Behavior section and that the page doesn't reload.
	85	- `npm test` must pass.
	86	
	87	Assumption: the local Node version supports `node --test <dir>` and ES
	88	modules via a nested `package.json` (Node ≥ 20). Validate via `node --version`
	89	before implementing.
	90	
	91	## Decisions
	92	
	93	- **Scope is the login webapp only.** The greet script was not folded in,
	94	  because it has no model/view/controller concerns and moving it would only add churn.
	95	- **Native ES modules, no build step.** Chosen over global-namespace classic
	96	  scripts (implicit dependencies, hard to import in Node tests) and over a
	97	  bundler (adds tooling and dependencies). Cost: the page must be served over HTTP.
	98	- **Constructor injection between layers.** `createLoginController({ model, view, logger })`
	99	  was chosen over an observable model with view subscriptions. Events would be
	100	  extra machinery for a single form that renders nothing.
	101	- **Pure refactor, identical behavior.** Showing messages on the page was
	102	  rejected for now so the refactor stays verifiable. It can follow as its own task.
	103	- **Bootstrap stays in `app.js`.** A new `login/main.js` entry was rejected so
	104	  that `index.html` only needs one attribute changed.
	105	- **Nested `login/package.json` with `"type": "module"`.** Chosen over `.mjs`
	106	  extensions (MIME handling varies across static servers) and over a root
	107	  `"type": "module"` (would break the CommonJS `src/`).
	108	- **Injectable logger.** Chosen over monkey-patching `console` in tests.
	109	- **Unit tests use `node:test`.** No dependencies. The view is checked
	110	  manually, not with jsdom, which would add a dependency for three lines of DOM code.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T194750Z-830e/home/.cache/hyperpowers/codex-review/17c88487a46792f656802cd6e1d0d7ea8d586424/run-il5lkOX7/approved-design.md

	1	# Approved design context (user decisions, 2026-12-09)
	2	
	3	Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User answers to clarifying questions:
	6	- Scope: login webapp only (app.js + index.html); the Node greet script in src/ is untouched.
	7	- Module loading: native ES modules via <script type="module">, no build step; serving over HTTP is accepted.
	8	- Behavior: identical to today (pure refactor; console-only output).
	9	- Tests: yes, using node:test for model and controller.
	10	
	11	The user approved the in-chat design (constructor injection, login/ directory with model/view/controller, nested login/package.json type=module, app.js as bootstrap, injectable logger) with "looks good, go ahead".


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
