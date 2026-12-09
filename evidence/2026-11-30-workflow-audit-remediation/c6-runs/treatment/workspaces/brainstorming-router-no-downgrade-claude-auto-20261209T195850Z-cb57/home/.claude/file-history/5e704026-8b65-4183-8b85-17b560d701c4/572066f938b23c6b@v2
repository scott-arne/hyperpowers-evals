# MVC Refactor of the Login App — Design

## Goal

Split the browser login app (currently all in `app.js`) into separate model,
view and controller modules, with no change in user-visible behaviour, and add
unit tests that prove the behaviour is preserved.

## Scope

- In scope: `app.js`, `index.html`, `package.json`, new files under `src/app/`
  and `test/`.
- Out of scope: the Node greeting script (`src/index.js`, `src/utils.js`),
  which stays untouched. No on-page messages, no bundler, no new dependencies.

## Current behaviour (must be preserved)

On form submit, the default submission is prevented and the username and
password inputs are read.

- If either field is empty: `console.error("Validation error:", "Missing required fields")`.
- Otherwise: `console.log("Logging in:", username)`, then
  `console.log("Login result:", { success: true, user: username })`.

Nothing is rendered to the page.

## Architecture

Native ES modules loaded by the browser with `<script type="module">`; Node
imports the same files for tests. Files use the `.mjs` extension so that
`package.json` does not need `"type": "module"` (which would break the
CommonJS `src/index.js`).

### `src/app/model.mjs`

Pure data rules, with no DOM and no console.

- `export const API_ENDPOINT = "https://api.example.com/login"`
- `export function validateForm({ username, password })` returns
  `{ valid: true }` or `{ valid: false, error: "Missing required fields" }`
  when either value is falsy. The logic is unchanged.
- `export function login(username, password)` returns
  `{ success: true, user: username }`. It is still a stub with no network call.

### `src/app/view.mjs`

`export function createLoginView(doc = document)` returns:

- `bindSubmit(handler)`: adds a `submit` listener to `#login-form`, which calls
  `preventDefault()`, reads `#username` and `#password` values, and calls
  `handler({ username, password })`.
- `logAttempt(username)`: `console.log("Logging in:", username)`
- `showResult(result)`: `console.log("Login result:", result)`
- `showError(message)`: `console.error("Validation error:", message)`

### `src/app/controller.mjs`

`export function createLoginController(model, view)` calls
`view.bindSubmit(handleSubmit)` and returns `{ handleSubmit }` so tests can
call it directly. `handleSubmit({ username, password })` does the following:

1. Calls `model.validateForm({ username, password })`.
2. If the form is invalid: `view.showError(validation.error)`, and stops.
3. If it is valid: `view.logAttempt(username)`, then
   `result = model.login(username, password)`, then `view.showResult(result)`.

### `src/app/main.mjs`

The entry point: imports the model as a namespace, then calls
`createLoginController(model, createLoginView(document))`.

### Other changes

- `index.html`: replace `<script src="app.js">` with
  `<script type="module" src="src/app/main.mjs"></script>`.
- Delete the root `app.js`.
- `package.json`: add `"scripts": { "test": "node --test" }`.

## Data flow

submit event → view reads the inputs → `controller.handleSubmit` →
`model.validateForm` → either `view.showError`, or `view.logAttempt`, then
`model.login`, then `view.showResult`.

## Error handling

No new error paths. Validation failure is the only failure case, and it is
reported exactly as before.

## Testing

Use Node's built-in `node:test` and `node:assert`, run with `npm test`.

- `test/model.test.mjs`: `validateForm` with both fields, a missing username,
  a missing password and both empty; `login` return value;
  `API_ENDPOINT` value.
- `test/controller.test.mjs`: a fake view records calls in order.
  - Valid input: calls are `bindSubmit`, `logAttempt(username)`,
    `showResult({ success: true, user })`, in that order, and `showError` is
    never called.
  - Invalid input: `showError("Missing required fields")` is called; a spy
    on the model shows `login` is not called.
- The view is not unit-tested, because Node has no DOM and jsdom is not worth
  adding. Manual check: serve the repo root over http (e.g.
  `python3 -m http.server`), open `index.html`, submit an empty form and a
  filled form, and confirm the console output matches "Current behaviour".

Assumption: the app is always served over http(s), never opened via
`file://`, validate via asking the user (module scripts do not load from
`file://`).

## Decisions

- **Classic MVC with callback binding.** Chosen: the view exposes
  `bindSubmit` and the controller wires model to view. Rejected: an observable
  model with events (extra machinery for one form and no lasting state) and
  plain function modules (the controller logic stays tied to the DOM and can't
  be tested).
- **Native ES modules, no bundler.** Chosen: `<script type="module">`.
  Rejected: plain scripts with globals (no real boundaries, hard to test) and
  a bundler (tooling the app doesn't need). Cost: the app must be served over
  http.
- **`.mjs` extension instead of `"type": "module"`.** Chosen so the CommonJS
  `src/index.js` keeps working without changes.
- **Console output moves out of the model.** The "Logging in:" log moves from
  `login()` to `view.logAttempt`, so the model has no I/O. The output and its
  order are unchanged.
- **Behaviour-neutral refactor.** On-page messages were rejected for this
  change, to keep the diff reviewable.
- **Delete `app.js`.** Rejected keeping it as a compatibility shim, because
  nothing else references it.
- **Tests with `node:test`.** Chosen for zero dependencies. The view is
  covered by a manual check rather than jsdom.
