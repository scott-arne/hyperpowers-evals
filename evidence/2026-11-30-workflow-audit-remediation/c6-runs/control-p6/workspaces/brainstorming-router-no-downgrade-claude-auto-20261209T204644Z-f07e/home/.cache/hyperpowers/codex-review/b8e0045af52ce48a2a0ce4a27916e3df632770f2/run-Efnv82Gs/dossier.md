# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T204644Z-f07e/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md

	1	# Login app MVC refactor
	2	
	3	## Goal
	4	
	5	Split the login webapp (`app.js`, loaded by `index.html`) into separate model,
	6	view and controller modules. This is a pure refactor: what the user sees and
	7	the console output stay the same.
	8	
	9	## Current state
	10	
	11	- `app.js` is a single classic script containing `API_ENDPOINT`, `validateForm`,
	12	  a stubbed `login`, and the DOM submit wiring. It reports results only via
	13	  `console.log` / `console.error`.
	14	- `index.html` loads it with `<script src="app.js">`. There is no build step
	15	  and no tests.
	16	- `src/index.js` and `src/utils.js` are an unrelated Node CommonJS "hello"
	17	  script (`package.json` `main`). They are out of scope and stay unchanged.
	18	
	19	## Global constraints
	20	
	21	- No build step and no new runtime or dev dependencies.
	22	- Browser modules load as native ES modules, so the page must be served over
	23	  http (e.g. `npx serve`). Opening it from `file://` won't work.
	24	- `src/` keeps working as CommonJS: `node src/index.js` prints `Hello, world!`.
	25	- Tests use Node's built-in runner (`node --test`).
	26	
	27	## Layout
	28	
	29	```
	30	index.html              <script type="module" src="app/main.js"></script>
	31	app/
	32	  package.json          {"type": "module"}
	33	  model.js
	34	  view.js
	35	  controller.js
	36	  main.js
	37	  test/
	38	    model.test.js
	39	    controller.test.js
	40	app.js                  deleted
	41	src/                    unchanged
	42	package.json            "scripts": {"test": "node --test app/test/"}
	43	```
	44	
	45	`app/package.json` scopes ES-module treatment to `app/`, so Node reads
	46	`app/**/*.js` as ES modules while the root and `src/` stay CommonJS.
	47	
	48	## Modules
	49	
	50	### model.js (no DOM access)
	51	
	52	- `export const API_ENDPOINT = "https://api.example.com/login"`
	53	- `export function validateForm({ username, password })` returns `{ valid: true }`
	54	  or `{ valid: false, error: "Missing required fields" }` when either field is
	55	  falsy. The logic is the same as today.
	56	- `export function login(username, password)` runs
	57	  `console.log("Logging in:", username)` and returns
	58	  `{ success: true, user: username }`. It is the same stub as today.
	59	
	60	### view.js (all DOM access)
	61	
	62	`export function createLoginView(doc = document)` returns:
	63	
	64	- `getCredentials()` returns `{ username, password }` from the values of
	65	  `#username` and `#password`.
	66	- `onSubmit(handler)` adds a `submit` listener on `#login-form` that calls
	67	  `event.preventDefault()` and then `handler()`.
	68	- `showResult(result)` runs `console.log("Login result:", result)`.
	69	- `showError(message)` runs `console.error("Validation error:", message)`.
	70	
	71	### controller.js
	72	
	73	`export function createLoginController({ model, view })` calls
	74	`view.onSubmit(handleSubmit)`, where `handleSubmit`:
	75	
	76	1. `const { username, password } = view.getCredentials()`
	77	2. `const validation = model.validateForm({ username, password })`
	78	3. If `validation.valid`: `view.showResult(model.login(username, password))`.
	79	   Otherwise: `view.showError(validation.error)`.
	80	
	81	The controller imports neither the model nor the view. Both are passed in.
	82	
	83	### main.js
	84	
	85	```js
	86	import * as model from "./model.js";
	87	import { createLoginView } from "./view.js";
	88	import { createLoginController } from "./controller.js";
	89	
	90	createLoginController({ model, view: createLoginView() });
	91	```
	92	
	93	## Behavior and error handling
	94	
	95	- Console messages keep the same text and order as today.
	96	- `login`, `validateForm` and `API_ENDPOINT` are no longer globals on
	97	  `window`, because module scope isn't global. Nothing in the repo uses them
	98	  as globals.
	99	- No new error handling. Nothing in the flow throws today.
	100	
	101	## Testing
	102	
	103	- `app/test/model.test.js`:
	104	  - `validateForm`: valid input; missing username; missing password; empty
	105	    strings for both
	106	  - `login`: returns `{ success: true, user }`
	107	- `app/test/controller.test.js` uses a fake view that records calls and
	108	  captures the `onSubmit` handler, plus a stub model that counts calls:
	109	  - Valid credentials: `login` is called with the username and password, and
	110	    `showResult` gets its return value. `showError` is not called.
	111	  - Missing fields: `showError("Missing required fields")` is called and
	112	    `login` is never called.
	113	- Manual browser check (`npx serve`, open the page): a filled-in submit and an
	114	  empty submit give the same console output as before the refactor.
	115	- `npm test` passes, and `node src/index.js` still prints `Hello, world!`.
	116	- README gets short "Run" (`npx serve`) and "Test" (`npm test`) notes.
	117	
	118	## Decisions
	119	
	120	- **Native ES modules, no bundler.** Chosen because the project has no
	121	  tooling. A bundler (works from `file://`) and ordered plain scripts (implicit
	122	  globals) were rejected. The cost is that the page must be served over http.
	123	- **MVC code lives in `app/`, not `src/`.** `src/` is an unrelated CommonJS
	124	  Node script. Mixing module systems in one folder, or folding `greet` into
	125	  the app, was rejected as out of scope.
	126	- **Pure refactor, console output unchanged.** Rendering messages on the page
	127	  was rejected for now because it bundles a behavior change into the refactor.
	128	  It can be a follow-up.
	129	- **Controller is handed a passive view and a pure model.** An observable
	130	  model with view subscriptions was rejected because there is no state that
	131	  outlives a submit. Function modules with a DOM-touching controller were
	132	  rejected because the layers wouldn't be separate and the controller couldn't
	133	  be tested.
	134	- **Node built-in test runner; view checked by hand.** Vitest + jsdom
	135	  (automated view tests) was rejected to avoid adding dev dependencies.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T204644Z-f07e/home/.cache/hyperpowers/codex-review/b8e0045af52ce48a2a0ce4a27916e3df632770f2/run-Efnv82Gs/approved-design.md

	1	# Approved design context (from the brainstorming session)
	2	
	3	Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User decisions (each chosen explicitly):
	6	1. Module loading: native ES modules (<script type="module">), no bundler; page served over http.
	7	2. src/index.js and src/utils.js (unrelated Node CommonJS script): leave untouched; MVC code in its own folder.
	8	3. Behavior: pure refactor; console output unchanged; no on-page messages.
	9	4. Tests: Node built-in runner (node --test) for model and controller; view verified manually.
	10	5. Wiring: controller receives a passive view and a pure model by injection (rejected: observable model; DOM-touching controller).
	11	6. Design sections approved: layout (app/ with app/package.json type=module, npm test = node --test app/test/), interfaces (as in spec), testing (as in spec).
	12	Environment: Node v26.14.0.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
