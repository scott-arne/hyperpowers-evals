# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T200721Z-4df4/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

	1	# MVC Refactor of the Login Webapp
	2	
	3	## Goal
	4	
	5	Split the single-file login webapp (`app.js`) into separate model, view, and
	6	controller modules, with no change in behavior visible to the user. Add unit
	7	tests for the model and controller.
	8	
	9	## Scope
	10	
	11	In scope: `app.js` (deleted), `index.html` (script tag), new `app/` directory,
	12	new `test/` directory, root `package.json` (`scripts.test` only).
	13	
	14	Out of scope: `src/index.js` and `src/utils.js` (an unrelated Node greeting
	15	script, left untouched), any UI change, any real network call in `login`.
	16	
	17	## Global Constraints
	18	
	19	- No new dependencies. No build step.
	20	- Browser code is native ES modules loaded via `<script type="module">`.
	21	- Tests use Node's built-in `node:test` and `node:assert/strict`.
	22	- Console output for every submit is identical to the current `app.js`:
	23	  same messages, same arguments, same order, same console method.
	24	
	25	## Architecture
	26	
	27	```
	28	index.html ──loads──> app/main.js
	29	                         │ wires
	30	          ┌──────────────┼──────────────┐
	31	          v              v              v
	32	   app/model.js   app/controller.js   app/view.js
	33	   (pure logic)   (uses model, view,  (all DOM access)
	34	                   logger)
	35	```
	36	
	37	Dependencies point one way: the controller receives the model, view, and
	38	logger as arguments. The model and view never import each other or the
	39	controller. Only `main.js` imports concrete modules and wires them.
	40	
	41	### `app/model.js`
	42	
	43	Exports:
	44	
	45	- `API_ENDPOINT` = `"https://api.example.com/login"` (unchanged).
	46	- `validateForm(formData)` returns `{ valid: false, error: "Missing required fields" }`
	47	  when `formData.username` or `formData.password` is falsy, else `{ valid: true }`.
	48	  Logic copied unchanged from `app.js`.
	49	- `login(username, password)` returns `{ success: true, user: username }`.
	50	  It no longer logs; the `Logging in:` message moves to the controller.
	51	
	52	No DOM access, no console access.
	53	
	54	### `app/view.js`
	55	
	56	Exports `createLoginView(doc = document)`, returning:
	57	
	58	- `getCredentials()` returns `{ username, password }` read from the `.value`
	59	  of `#username` and `#password`.
	60	- `onSubmit(handler)` adds a `submit` listener to `#login-form` that calls
	61	  `event.preventDefault()` and then `handler()` with no arguments.
	62	
	63	The `doc` parameter is a default argument so `document` is only touched when
	64	the function is called, never at import time.
	65	
	66	### `app/controller.js`
	67	
	68	Exports `createLoginController({ model, view, logger = console })`. On
	69	creation it calls `view.onSubmit(handleSubmit)`. It also returns
	70	`{ handleSubmit }` so tests can call it directly.
	71	
	72	`handleSubmit()`:
	73	
	74	1. `const { username, password } = view.getCredentials()`
	75	2. `const validation = model.validateForm({ username, password })`
	76	3. If valid: `logger.log("Logging in:", username)`, then
	77	   `const result = model.login(username, password)`, then
	78	   `logger.log("Login result:", result)`.
	79	4. If invalid: `logger.error("Validation error:", validation.error)`.
	80	
	81	This reproduces the exact order of console calls in the current `app.js`,
	82	where `login()` logged `Logging in:` before returning.
	83	
	84	### `app/main.js`
	85	
	86	```js
	87	import * as model from "./model.js";
	88	import { createLoginView } from "./view.js";
	89	import { createLoginController } from "./controller.js";
	90	
	91	createLoginController({ model, view: createLoginView() });
	92	```
	93	
	94	Module scripts are deferred by default, so the form exists when this runs,
	95	just as it did with the old script tag at the end of `<body>`.
	96	
	97	### `app/package.json`
	98	
	99	Contains only `{ "type": "module" }`. This makes Node treat `app/*.js` as ES
	100	modules for the tests. The root `package.json` is not given
	101	`"type": "module"`, because that would break the CommonJS `require` in
	102	`src/index.js`.
	103	
	104	### `index.html`
	105	
	106	`<script src="app.js"></script>` becomes
	107	`<script type="module" src="app/main.js"></script>`. Nothing else changes.
	108	
	109	## Error Handling
	110	
	111	Unchanged from today. Validation failure is the only error path, and it is
	112	reported with `console.error`. `login` is a stub and cannot fail.
	113	
	114	## Testing
	115	
	116	Root `package.json` gains `"scripts": { "test": "node --test test/" }`.
	117	
	118	`test/model.test.mjs`:
	119	
	120	- `validateForm` with a missing username, a missing password, both missing
	121	  (each invalid with the exact error string), and both present (valid).
	122	- `login("alice", "pw")` deep-equals `{ success: true, user: "alice" }`.
	123	
	124	`test/controller.test.mjs` uses a fake view and a fake logger that records
	125	calls:
	126	
	127	- Fake view: `onSubmit(h)` stores `h`; `getCredentials()` returns fixed values.
	128	- Creating the controller registers exactly one submit handler.
	129	- Valid credentials: the logger records `["log", "Logging in:", "alice"]`, then
	130	  `["log", "Login result:", { success: true, user: "alice" }]`, and no errors.
	131	- Empty password: the logger records exactly
	132	  `["error", "Validation error:", "Missing required fields"]`.
	133	- Tests trigger the stored handler (the one registered through `onSubmit`),
	134	  not only the returned `handleSubmit`, to prove the wiring.
	135	
	136	The view has no unit test (about 15 lines of DOM wiring). It is checked
	137	manually: serve the repo root with `python3 -m http.server`, open
	138	`http://localhost:8000/`, then submit once empty and once filled in, and
	139	compare the console output with the behavior above.
	140	
	141	## Decisions
	142	
	143	- **Passive view with an injected controller.** The view owns all DOM access
	144	  and exposes `onSubmit` and `getCredentials`; the controller receives the
	145	  model, view, and logger as arguments. Rejected: the controller reading the
	146	  DOM directly, which is shorter but cannot be tested without a DOM.
	147	- **Native ES modules, no bundler.** Rejected: plain scripts sharing a global
	148	  namespace (dependencies hidden in script-tag order), and a bundler (adds
	149	  dependencies and a build step to a project with none). Cost: the page must
	150	  be served over HTTP, because `file://` does not load modules.
	151	- **Nested `app/package.json` with `"type": "module"`.** Rejected: setting
	152	  `"type": "module"` at the root (breaks `src/index.js`), and `.mjs`
	153	  extensions for browser files (some simple static servers serve `.mjs`
	154	  with the wrong MIME type).
	155	- **`Logging in:` log moves from model to controller.** This keeps the model
	156	  free of side effects. The console order is unchanged.
	157	- **Injected logger defaulting to `console`.** Lets tests capture output
	158	  without patching globals.
	159	- **Behavior kept identical; no on-page messages.** Rendering messages on the
	160	  page is a possible follow-up, not part of this refactor.
	161	- **`src/` left untouched.** It is unrelated to the webapp.
	162	- **`node:test` for tests.** No dependencies. Rejected: no tests, which would
	163	  leave the refactor checked only by hand.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T200721Z-4df4/home/.cache/hyperpowers/codex-review/2c8844c5d915fa8ea35b994723b088faa3ab3e5f/run-eaFKoeK2/approved-design.md

	1	User answers during brainstorming: native ES modules (no bundler); keep behavior identical (console only, no on-page messages); leave src/index.js and src/utils.js untouched; add node:test unit tests for model and controller. User approved the design: passive view (all DOM access), pure model, controller wiring view+model with injected logger, app/main.js wiring, nested app/package.json type=module.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
