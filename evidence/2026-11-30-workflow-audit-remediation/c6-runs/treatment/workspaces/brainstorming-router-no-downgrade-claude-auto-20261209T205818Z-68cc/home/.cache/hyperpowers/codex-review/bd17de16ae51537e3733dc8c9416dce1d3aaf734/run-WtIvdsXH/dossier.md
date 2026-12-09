# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T205818Z-68cc/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

	1	# MVC Refactor of the Login Webapp — Design
	2	
	3	## Goal
	4	
	5	Split the single-file login webapp (`app.js` + `index.html`) into separate
	6	model, view, and controller modules, with unit tests for the model and
	7	controller. User-visible behavior stays identical.
	8	
	9	## Scope
	10	
	11	- In scope: the browser login app (`app.js`, `index.html`).
	12	- Out of scope: `src/index.js` and `src/utils.js` (an unrelated Node
	13	  hello-world). They stay unchanged and stay CommonJS.
	14	
	15	## Layout
	16	
	17	```
	18	web/
	19	  index.html          # moved from root; loads <script type="module" src="main.js">
	20	  package.json        # {"private": true, "type": "module", "scripts": {"test": "node --test"}}
	21	  main.js             # wiring only
	22	  model.js
	23	  view.js
	24	  controller.js
	25	  test/model.test.js
	26	  test/controller.test.js
	27	```
	28	
	29	The root `app.js` and `index.html` are deleted. The root `package.json` gains
	30	`"scripts": {"test": "npm --prefix web test"}`; its `main` field is unchanged.
	31	`README.md` gains a short section on running (`npx serve web`, then open the
	32	printed URL) and testing (`npm test`).
	33	
	34	## Components
	35	
	36	**`model.js`** — data rules, no DOM, no UI output.
	37	- `export const API_ENDPOINT = "https://api.example.com/login"`
	38	- `export function validateForm({ username, password })` → `{ valid: true }`
	39	  or `{ valid: false, error: "Missing required fields" }` when either field
	40	  is falsy (same rule as today).
	41	- `export function login(username, password)` → logs
	42	  `console.log("Logging in:", username)` and returns
	43	  `{ success: true, user: username }`. Stays a synchronous stub.
	44	
	45	**`view.js`** — the only module that touches `document`, and the only one
	46	that writes UI feedback to the console.
	47	- `export function createView(doc)` returns:
	48	  - `getCredentials()` → `{ username, password }` from `#username` / `#password` values.
	49	  - `onSubmit(handler)` → adds a `submit` listener on `#login-form` that calls
	50	    `e.preventDefault()` and then `handler()`.
	51	  - `showResult(result)` → `console.log("Login result:", result)`.
	52	  - `showError(error)` → `console.error("Validation error:", error)`.
	53	
	54	**`controller.js`** — connects model and view; no DOM.
	55	- `export function createController(model, view)` calls
	56	  `view.onSubmit(handleSubmit)` and returns `{ handleSubmit }`.
	57	- `handleSubmit()`: `const { username, password } = view.getCredentials()`;
	58	  `const v = model.validateForm({ username, password })`; if `v.valid`, call
	59	  `view.showResult(model.login(username, password))`; otherwise call
	60	  `view.showError(v.error)`.
	61	
	62	**`main.js`** — `createController(model, createView(document))`, where
	63	`model` is `import * as model from "./model.js"`.
	64	
	65	## Data flow
	66	
	67	Form submit → view listener (`preventDefault`) → `controller.handleSubmit` →
	68	`view.getCredentials` → `model.validateForm` → (valid) `model.login` →
	69	`view.showResult`, or (invalid) `view.showError`.
	70	
	71	## Behavior preservation
	72	
	73	The console output, its order, and its messages match today's `app.js`
	74	exactly. Today's console output, for reference:
	75	- valid: `Logging in: <user>` then `Login result: {success: true, user: <user>}`
	76	- invalid: `console.error` `Validation error: Missing required fields`
	77	
	78	Nothing new is rendered on the page.
	79	
	80	## Error handling
	81	
	82	No new error handling. The `login()` stub cannot fail.
	83	
	84	## Testing
	85	
	86	Runner: Node's built-in `node:test` with `node:assert/strict`, no dependencies.
	87	
	88	- `test/model.test.js`: `validateForm` returns valid for both fields present;
	89	  invalid with `"Missing required fields"` for missing username, missing
	90	  password, and both missing; `login` returns `{ success: true, user }`.
	91	- `test/controller.test.js`: with a fake view (records calls, returns preset
	92	  credentials, captures the `onSubmit` handler) and a spy model:
	93	  - `createController` registers a handler through `view.onSubmit`.
	94	  - valid credentials → `login` called with them, `showResult` gets its
	95	    return value, `showError` not called.
	96	  - invalid credentials → `showError("Missing required fields")`, `login`
	97	    and `showResult` not called.
	98	- View: no unit tests (no jsdom). Check it by hand: run `npx serve web`, open
	99	  the page, submit with fields empty and with fields filled, and compare the
	100	  console output against the Behavior preservation section.
	101	
	102	Node v26 is installed, so `node --test` discovers `test/*.test.js` on its own.
	103	
	104	## Decisions
	105	
	106	- **Scope is the webapp only.** `src/` is left alone. Moving or deleting it was
	107	  rejected: it is unrelated to the UI and doesn't map onto MVC.
	108	- **Native ES modules, no build step.** Rejected classic scripts with shared
	109	  globals (implicit dependencies, hard to test) and a bundler (tooling out of
	110	  proportion to the app). Cost: the page must be served over HTTP, not opened
	111	  from `file://`.
	112	- **Webapp lives in `web/` with its own `package.json` (`"type": "module"`).**
	113	  Rejected setting `"type": "module"` at the root: it would break the
	114	  CommonJS `require` in `src/index.js`. Rejected `.mjs` extensions: they would
	115	  be noisier in the browser imports.
	116	- **Passive view, controller in the middle.** Rejected an observable model
	117	  (an event system for a single form) and class-based components (more
	118	  ceremony, same split).
	119	- **Factory functions, not classes.** They are simpler to fake in tests.
	120	- **Pure refactor, behavior identical.** Rejected rendering messages on the
	121	  page during the refactor, so any regression is easy to spot.
	122	- **Tests with `node:test`, no dependencies.** Rejected Vitest + jsdom (dev
	123	  dependencies only to test a four-function view).


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-no-downgrade-claude-auto-20261209T205818Z-68cc/home/.cache/hyperpowers/codex-review/bd17de16ae51537e3733dc8c9416dce1d3aaf734/run-WtIvdsXH/approved-design.md

	1	# Approved design context (from the user conversation)
	2	
	3	Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
	4	
	5	User answers:
	6	- Scope: login webapp only (app.js + index.html); src/ Node hello-world untouched.
	7	- Module loading: native ES modules, no build step.
	8	- Behavior: keep identical (console output only, nothing rendered on page).
	9	- Tests: node:test, no dependencies, model + controller tested with fake view.
	10	
	11	User approved the in-chat design (passive view, controller-mediated, web/ dir with own package.json type:module, factory functions) with "looks good, go ahead".
	12	
	13	Pre-refactor app.js (for behavior comparison):
	14	```js
	15	const API_ENDPOINT = "https://api.example.com/login";
	16	function login(username, password) {
	17	  console.log("Logging in:", username);
	18	  return { success: true, user: username };
	19	}
	20	function validateForm(formData) {
	21	  if (!formData.username || !formData.password) {
	22	    return { valid: false, error: "Missing required fields" };
	23	  }
	24	  return { valid: true };
	25	}
	26	document.getElementById("login-form").addEventListener("submit", (e) => {
	27	  e.preventDefault();
	28	  const username = document.getElementById("username").value;
	29	  const password = document.getElementById("password").value;
	30	  const validation = validateForm({ username, password });
	31	  if (validation.valid) {
	32	    const result = login(username, password);
	33	    console.log("Login result:", result);
	34	  } else {
	35	    console.error("Validation error:", validation.error);
	36	  }
	37	});
	38	```


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
