# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T202751Z-95a6/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

	1	# MVC Refactor of the Login Page
	2	
	3	## Goal
	4	
	5	Split the login page in `app.js` into separate model, view and controller
	6	modules. This is a pure refactor: what the user sees and what the console
	7	prints stay exactly as they are today.
	8	
	9	## Scope
	10	
	11	- In scope: `app.js` (removed), `index.html`, root `package.json`, `README.md`,
	12	  and a new `app/` directory.
	13	- Out of scope: `src/index.js` and `src/utils.js`, the separate CommonJS greeting
	14	  script. They stay untouched, and the root `package.json` keeps its CommonJS
	15	  default so `src/` keeps working.
	16	
	17	## Global Constraints
	18	
	19	- ES modules in the browser, loaded via `<script type="module">`.
	20	- No new dependencies. Tests use Node's built-in `node:test` and `node:assert`.
	21	- Observable behavior is unchanged: the same console messages, in the same order,
	22	  for the same inputs.
	23	
	24	## Layout
	25	
	26	```
	27	app/
	28	  package.json              {"type": "module"}   scopes ESM to app/
	29	  model.js                  API_ENDPOINT, validateForm, login
	30	  view.js                   createView(doc)
	31	  controller.js             createController(model, view)
	32	  main.js                   entry point; wires the three together
	33	  test/model.test.js
	34	  test/controller.test.js
	35	index.html                  <script type="module" src="app/main.js"></script>
	36	app.js                      deleted
	37	package.json                adds "scripts": {"test": "node --test app/test/"}
	38	README.md                   notes that the page must be served over http
	39	```
	40	
	41	## Components
	42	
	43	### Model (`app/model.js`)
	44	
	45	Pure logic with no DOM access. Exports:
	46	
	47	- `API_ENDPOINT`: unchanged constant.
	48	- `validateForm({ username, password })`: returns `{ valid: false, error: "Missing required fields" }`
	49	  if either field is falsy, otherwise `{ valid: true }`.
	50	- `login(username, password)`: logs `"Logging in:", username` and returns
	51	  `{ success: true, user: username }`. It stays a synchronous stub, and the
	52	  comment about the future POST to `API_ENDPOINT` is kept.
	53	
	54	The function bodies move over from `app.js` unchanged.
	55	
	56	### View (`app/view.js`)
	57	
	58	The only module that touches the DOM. `createView(doc)` takes the document
	59	(injected, so nothing reads the global `document`) and returns:
	60	
	61	- `getCredentials()`: returns `{ username, password }` from `#username` and `#password`.
	62	- `onSubmit(handler)`: attaches a submit listener to `#login-form` that calls
	63	  `preventDefault()` and then `handler()` with no arguments. The controller
	64	  never sees the DOM event.
	65	- `showError(message)`: `console.error("Validation error:", message)`.
	66	- `showSuccess(result)`: `console.log("Login result:", result)`.
	67	
	68	Today `showError` and `showSuccess` only log to the console. If on-page
	69	messages are wanted later, they can be added inside the view without touching
	70	the controller.
	71	
	72	### Controller (`app/controller.js`)
	73	
	74	`createController(model, view)` registers a single handler with
	75	`view.onSubmit`. On submit it:
	76	
	77	1. calls `view.getCredentials()`;
	78	2. calls `model.validateForm(credentials)`;
	79	3. if valid, calls `model.login(username, password)` and then `view.showSuccess(result)`;
	80	4. if not valid, calls `view.showError(validation.error)` and does not call `login`.
	81	
	82	The model and view are passed in as parameters, so tests can substitute fakes.
	83	
	84	### Entry point (`app/main.js`)
	85	
	86	```js
	87	import * as model from "./model.js";
	88	import { createView } from "./view.js";
	89	import { createController } from "./controller.js";
	90	
	91	createController(model, createView(document));
	92	```
	93	
	94	## Error Handling
	95	
	96	Nothing beyond what exists today. `login` cannot fail, so there is no try/catch
	97	or async flow. Handling network errors belongs to the future change that
	98	replaces the stub with a real POST.
	99	
	100	## Testing
	101	
	102	- `app/test/model.test.js`: missing username → invalid with the error message;
	103	  missing password → invalid; both present → valid; `login` returns
	104	  `{ success: true, user }`.
	105	- `app/test/controller.test.js`: a fake view records `onSubmit`, `showError` and
	106	  `showSuccess` calls and returns canned credentials; a stub model records calls.
	107	  A valid submit leads to `showSuccess` with the login result. An invalid submit
	108	  leads to `showError` with the validation message, and `login` is never called.
	109	- The view gets no automated tests, because that would need jsdom. Instead it is
	110	  checked by hand: serve the page (for example `npx serve .`), submit it empty
	111	  and then with both fields filled, and compare the console output with the
	112	  pre-refactor `app.js`.
	113	- `npm test` runs `node --test app/test/`.
	114	
	115	## Decisions
	116	
	117	- **ES modules over plain scripts or a bundler.** The user chose ES modules.
	118	  Imports are explicit and the model and controller can be tested in Node with
	119	  no DOM. Plain scripts with a global namespace were rejected because their
	120	  dependencies are implicit. CommonJS plus a bundler was rejected because it
	121	  needs a build step for a three-file app. Cost: the page has to be served over
	122	  http, because browsers block module scripts opened from `file://`.
	123	- **ESM scoped to `app/` by a nested `package.json`.** Setting `"type": "module"`
	124	  in the root `package.json` was rejected because it would break `src/index.js`,
	125	  which uses `require`.
	126	- **Function modules with a thin controller, not classes with an observer.** The
	127	  observer version was rejected because the app has no long-lived state to
	128	  observe, so the event system would be pure overhead. Merging the view and
	129	  controller was rejected because it is not the MVC split that was asked for.
	130	- **Behavior stays identical.** On-page messages were rejected for this change
	131	  to keep it a pure refactor that can be checked against the old output.
	132	- **The view injects the document and swallows the DOM event.** The view
	133	  receives the document as a parameter and calls `preventDefault()` itself, so
	134	  the controller never sees DOM objects and can be tested with a plain-object
	135	  fake.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T202751Z-95a6/home/.cache/hyperpowers/codex-review/0e8f8989df2ab177622b90ddee5fffaec81e1c4e/run-2q5ZygWa/approved-design.md

	1	# Approved design context
	2	
	3	Original request (verbatim): "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User decisions:
	6	- Module system: ES modules (<script type="module">), page served over http.
	7	- Scope: leave src/ (CommonJS greet script) untouched; refactor only app.js + index.html.
	8	- Behavior: keep identical (console output only, no on-page messages).
	9	- Tests: node:test, no dependencies.
	10	- Approach: function modules with thin controller (createView(doc), createController(model, view)); user approved design section 1 (layout/loading) and section 2 (data flow, error handling, testing).


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
