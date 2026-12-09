# MVC Refactor of the Login App — Design

## Goal

Split the browser login app (`app.js`) into separate model, view, and
controller modules with no change in user-visible behavior, and add unit
tests that prove the model and controller behave as before.

## Scope

In scope: `app.js`, `index.html`, `package.json`, `README.md`, new files under
`js/` and `test/`.

Out of scope: `src/index.js` and `src/utils.js` (an unrelated CommonJS greeting
script the page never loads). They are not modified and must keep running with
`node src/index.js`.

## Current behavior (must be preserved)

On submit of `#login-form`, the page:

1. Calls `preventDefault()` on the submit event.
2. Reads `#username` and `#password` values.
3. If either is falsy (including empty string), logs
   `console.error("Validation error:", "Missing required fields")`.
4. Otherwise logs `console.log("Logging in:", username)`, then
   `console.log("Login result:", { success: true, user: username })`.

Nothing is rendered to the page. `API_ENDPOINT` is
`"https://api.example.com/login"` and is defined but not used for any request.

## Architecture

Passive View + Controller. The Model is pure, the View is a thin DOM adapter,
the Controller holds the flow and receives both through its constructor.

### `js/model.js` (ES module)

- `export const API_ENDPOINT = "https://api.example.com/login";`
- `export function validateForm(formData)` returns
  `{ valid: false, error: "Missing required fields" }` when
  `formData.username` or `formData.password` is falsy, otherwise
  `{ valid: true }`.
- `export function login(username, password)` logs
  `console.log("Logging in:", username)` and returns
  `{ success: true, user: username }`.
- No DOM access.

### `js/view.js` (ES module)

`export class LoginView`

- `constructor(root)` takes a `document`-like object (anything with
  `getElementById`).
- `getCredentials()` returns `{ username, password }` from the `value` of
  `#username` and `#password`.
- `onSubmit(handler)` attaches a `submit` listener to `#login-form` that calls
  `event.preventDefault()` and then `handler()` with no arguments.
- `showResult(result)` runs `console.log("Login result:", result)`.
- `showError(message)` runs `console.error("Validation error:", message)`.

Console output belongs to the View so a later on-page display changes only this
file.

### `js/controller.js` (ES module)

`export class LoginController`

- `constructor(view, model)` stores both. `model` is any object exposing
  `validateForm` and `login` (in production, the `js/model.js` module
  namespace).
- `init()` calls `view.onSubmit(() => this.handleSubmit())`.
- `handleSubmit()`:
  1. `const { username, password } = view.getCredentials()`
  2. `const validation = model.validateForm({ username, password })`
  3. If `validation.valid`: `view.showResult(model.login(username, password))`
  4. Else: `view.showError(validation.error)`

### `app.js` (entry point, ES module)

Wiring only:

```js
import * as model from "./js/model.js";
import { LoginView } from "./js/view.js";
import { LoginController } from "./js/controller.js";

new LoginController(new LoginView(document), model).init();
```

### `index.html`

The script tag becomes `<script type="module" src="app.js"></script>`. No other
markup changes.

### Module-type configuration

- `js/package.json` contains `{ "type": "module" }` so Node treats `js/*.js` as
  ES modules for tests.
- Root `package.json` keeps no `"type"` field, so `src/*.js` stays CommonJS.
- Tests are `.mjs` files so they are ES modules regardless of the root setting.
- `app.js` sits at the root and is only loaded by the browser as a module; Node
  never runs it.

## Data flow

submit event → `LoginView` (preventDefault) → `LoginController.handleSubmit`
→ `view.getCredentials` → `model.validateForm` → either `model.login` →
`view.showResult`, or `view.showError`.

## Error handling

The only error path is validation failure, reported through
`view.showError`. The stub `login` cannot fail; no new error handling is added.

## Testing

Runner: Node's built-in `node:test` with `node:assert/strict`, no dependencies.
Root `package.json` gains `"scripts": { "test": "node --test" }`, relying on
Node's default discovery of `**/*.test.mjs` (Node v26 in this environment).

- `test/model.test.mjs`
  - `validateForm` returns `{ valid: true }` for non-empty username and password.
  - Returns the missing-fields error when username is missing, when password is
    missing, and when either is an empty string.
  - `login("alice", "pw")` returns `{ success: true, user: "alice" }`.
- `test/controller.test.mjs` (fake View object recording calls; real model)
  - `init()` registers a handler via `view.onSubmit`.
  - Valid credentials: `showResult` called once with
    `{ success: true, user: "alice" }`; `showError` not called.
  - Invalid credentials: `showError` called once with
    `"Missing required fields"`; `showResult` not called.
- The View is not unit tested (thin DOM adapter; no E2E per decision below).

Manual check: serve the repo root with a static server, submit the form empty
and filled, and confirm the console output matches "Current behavior".

Success criteria: `npm test` passes; `node src/index.js` still prints
`Hello, world!`; manual check matches current behavior.

## Documentation

`README.md` gains a short "Running" note: the page uses ES modules, so open it
through a local static server (for example `npx serve .`) rather than
`file://`, and run tests with `npm test`.

## Decisions

- **Scope limited to the login app.** Chosen: refactor `app.js` only. Rejected:
  folding `src/` greeting code into MVC (unrelated Node script, churn without
  benefit) and deleting `src/` (not requested).
- **Native ES modules, no bundler.** Chosen: `<script type="module">` with
  `import`/`export`. Rejected: global-sharing plain scripts (weak boundaries,
  hard to test) and a bundler (setup out of proportion to app size). Cost: the
  page needs a static server instead of `file://`.
- **Behavior kept identical.** Chosen: console-only output, owned by the View.
  Rejected: on-page messages (a feature, not a refactor).
- **Passive View + Controller.** Chosen: constructor-injected View and Model.
  Rejected: observer-style MVC (no changing state to observe) and plain function
  modules (harder to substitute a fake View).
- **Unit tests via `node:test`.** Chosen: model and controller unit tests.
  Rejected: no tests (no proof of preserved behavior) and Playwright E2E
  (dependency and browser install weight).
- **New code under `js/` with a scoped `package.json`.** Chosen: `js/` with
  `{ "type": "module" }`. Rejected: root `"type": "module"` (breaks CommonJS
  `src/`) and putting files in `src/` (mixes with the Node script).
