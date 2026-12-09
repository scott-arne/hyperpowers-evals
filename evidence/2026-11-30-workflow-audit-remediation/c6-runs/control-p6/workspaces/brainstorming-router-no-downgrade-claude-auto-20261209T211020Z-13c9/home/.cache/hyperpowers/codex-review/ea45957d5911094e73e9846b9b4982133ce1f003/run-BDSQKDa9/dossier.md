# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T211020Z-13c9/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md

	1	# Login page MVC refactor: design
	2	
	3	## Goal
	4	
	5	Split the login page script (`app.js`) into separate model, view and controller modules, with no change in behavior. The browser console output for an empty submit and a filled submit is the same before and after.
	6	
	7	Out of scope: `src/index.js` and `src/utils.js` (the Node `greet` entry point). The web page does not use them, and they stay as they are.
	8	
	9	## Global Constraints
	10	
	11	- Native ES modules in the browser. No bundler and no build step.
	12	- No runtime dependencies are added. No dev dependencies are added.
	13	- Tests use the Node built-in runner (`node:test`, `node:assert`).
	14	- Pure refactor: same validation rules, same `login` stub return value, same console messages.
	15	
	16	## Current state
	17	
	18	`app.js` holds four things: the `API_ENDPOINT` constant, `login(username, password)` (logs `"Logging in:"` and returns `{ success: true, user }`), `validateForm(formData)` (returns `{ valid: false, error: "Missing required fields" }` when username or password is empty, otherwise `{ valid: true }`), and a submit listener on `#login-form` that reads `#username` and `#password`, validates, then logs `"Login result:"` or `console.error`s `"Validation error:"`. `index.html` loads it with `<script src="app.js">`.
	19	
	20	## Architecture
	21	
	22	```
	23	public/
	24	  index.html          # same markup; <script type="module" src="js/main.js">
	25	  js/
	26	    package.json      # {"type": "module"}
	27	    model.js
	28	    view.js
	29	    controller.js
	30	    main.js
	31	test/
	32	  model.test.mjs
	33	  controller.test.mjs
	34	```
	35	
	36	Root `app.js` and `index.html` are deleted. The nested `public/js/package.json` makes Node load these `.js` files as ES modules for the tests. Setting `"type": "module"` in the root `package.json` instead would break `src/index.js`, which uses `require`.
	37	
	38	### model.js
	39	
	40	No DOM access. Exports `API_ENDPOINT`, `validateForm(formData)` and `login(username, password)`, moved over from `app.js` with identical bodies, including `login`'s `console.log("Logging in:", username)`.
	41	
	42	### view.js
	43	
	44	The only module that touches the DOM. Exports `createView(doc)`, which returns:
	45	
	46	- `bindSubmit(handler)`: adds a `submit` listener to `#login-form` that calls `e.preventDefault()` and then `handler()`.
	47	- `getCredentials()`: returns `{ username, password }` from the `#username` and `#password` input values.
	48	- `showError(message)`: `console.error("Validation error:", message)`.
	49	- `showResult(result)`: `console.log("Login result:", result)`.
	50	
	51	`doc` is passed in rather than read from the global `document`, so the module has no side effects on import.
	52	
	53	### controller.js
	54	
	55	Exports `createController(model, view)`, which returns:
	56	
	57	- `init()`: calls `view.bindSubmit(handleSubmit)`.
	58	- `handleSubmit()`: reads `view.getCredentials()`, calls `model.validateForm(credentials)`. If valid, calls `model.login(username, password)` and passes the result to `view.showResult`. If invalid, calls `view.showError(validation.error)` and does not call `login`.
	59	
	60	The controller imports nothing. Model and view never reference each other.
	61	
	62	### main.js
	63	
	64	```js
	65	import * as model from "./model.js";
	66	import { createView } from "./view.js";
	67	import { createController } from "./controller.js";
	68	
	69	createController(model, createView(document)).init();
	70	```
	71	
	72	## Data flow
	73	
	74	Submit event (view) → `controller.handleSubmit` → `view.getCredentials` → `model.validateForm` → `model.login` → `view.showResult`, or `view.showError` on validation failure.
	75	
	76	## Error handling
	77	
	78	None added. The current code has none, and validation failures follow the same path as today through `showError`.
	79	
	80	## Running and testing
	81	
	82	Root `package.json` gains two scripts:
	83	
	84	- `"start": "npx serve public"`. ES modules do not load from `file://`, so the page must be served over HTTP.
	85	- `"test": "node --test test/"`.
	86	
	87	Tests:
	88	
	89	- `test/model.test.mjs`: `validateForm` with missing username, missing password, both missing, and both present; `login` returns `{ success: true, user: <username> }`.
	90	- `test/controller.test.mjs`: uses a fake view (records calls, returns fixed credentials) and a stub model. Valid input calls `login` with the credentials and passes its return value to `showResult`. Invalid input calls `showError` with the validation message and never calls `login`. `init()` registers a handler through `bindSubmit`, and invoking that handler runs the same flow.
	91	- The view gets a manual browser check: run `npm start`, submit the empty form, then a filled form, and compare console output with the original `app.js`.
	92	
	93	The model tests are written first, against functions copied verbatim from `app.js`, so they record current behavior before anything else moves.
	94	
	95	## Decisions
	96	
	97	- **Native ES modules**: chosen over plain scripts sharing a global namespace (load order manual, dependencies implicit) and over CommonJS with a bundler (adds tooling and a build output for about 60 lines). Cost: the page must be served over HTTP.
	98	- **Pure refactor**: on-page feedback messages were rejected for this change so the refactor can be checked by comparing console output. The view keeps console-only output.
	99	- **Controller receives model and view**: chosen over the view calling the controller directly (the view would depend on the controller and could not be tested alone) and over an observer/event model (indirection with no shared state to justify it).
	100	- **Nested `package.json` in `public/js`**: chosen over a root `"type": "module"` (breaks `src/index.js`) and over `.mjs` source files (the files keep the `.js` extension the browser references).
	101	- **Tooling limited to `node:test`**: ESLint/Prettier and Playwright were declined as more setup than this code size warrants.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T211020Z-13c9/home/.cache/hyperpowers/codex-review/ea45957d5911094e73e9846b9b4982133ce1f003/run-BDSQKDa9/approved-design.md

	1	# Approved design context (user decisions, 2026-12-09)
	2	Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	3	User-approved choices:
	4	- Module loading: native ES modules (<script type="module">); serving over HTTP is acceptable.
	5	- Behavior: pure refactor; console-only output preserved, no on-page messages.
	6	- Wiring: controller receives model and view (createController(model, view)); main.js bootstraps.
	7	- src/ (Node greet entry point) is out of scope.
	8	- Tooling: node:test unit tests only; no ESLint/Prettier, no Playwright.
	9	- User approved design section 1 (structure and data flow) in chat.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
