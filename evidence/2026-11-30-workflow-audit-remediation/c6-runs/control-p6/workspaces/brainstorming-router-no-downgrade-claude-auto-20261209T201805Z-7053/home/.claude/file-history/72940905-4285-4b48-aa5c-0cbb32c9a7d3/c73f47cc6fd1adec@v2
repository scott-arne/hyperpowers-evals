# Login page MVC refactor: design

## Goal

Split the login page's single script (`app.js`) into separate model, view, and
controller modules. The observable behavior stays exactly as it is today.

## Scope

In scope: `app.js`, `index.html`, the root `package.json` (test script only),
and new files under `js/` and `test/`.

Out of scope: `src/index.js` and `src/utils.js`, a separate CommonJS Node
program that stays as it is. Also out of scope: showing messages in the page,
a real network call to `API_ENDPOINT`, and any build step.

## Current behavior (to preserve)

- Submitting the form calls `preventDefault`, so the page does not reload.
- If username or password is empty, it logs
  `console.error("Validation error:", "Missing required fields")`.
- Otherwise it logs `console.log("Logging in:", username)` and then
  `console.log("Login result:", { success: true, user: username })`.

## File layout

```
index.html            <script type="module" src="js/main.js">
js/package.json       {"type": "module"}
js/model.js
js/view.js
js/controller.js
js/main.js
test/package.json     {"type": "module"}
test/model.test.js
test/controller.test.js
app.js                deleted
```

## Components

### `js/model.js`

Exports `API_ENDPOINT`, `validateForm(formData)`, and `login(username, password)`.
Both functions are copied from `app.js` without changes, including the
`console.log("Logging in:", username)` in `login`. The model never touches the DOM.

- `validateForm({username, password})` returns `{ valid: true }` or
  `{ valid: false, error: "Missing required fields" }` (any falsy field fails).
- `login(username, password)` returns `{ success: true, user: username }`.

### `js/view.js`

Exports `class LoginView`. The constructor takes `doc = document` and looks up
`#login-form`, `#username`, and `#password`. This is the only module that
touches the DOM.

- `onSubmit(handler)`: adds a submit listener that calls `preventDefault()` and
  then `handler({ username, password })` with the current input values.
- `showResult(result)`: `console.log("Login result:", result)`.
- `showError(message)`: `console.error("Validation error:", message)`.

### `js/controller.js`

Exports `class LoginController`. The constructor takes `(model, view)` and
calls `view.onSubmit(...)`. On each submission:

1. `model.validateForm({ username, password })`
2. If valid: `view.showResult(model.login(username, password))`
3. If invalid: `view.showError(validation.error)`; `login` is not called.

The controller never touches the DOM or `document`.

### `js/main.js`

Imports the three modules and runs `new LoginController(model, new LoginView())`.
Here `model` is the namespace import of `model.js`.

## Data flow

Submit event → view reads the inputs → controller handler → model validates →
model logs in → view shows the result or the error.

## Error handling

No new failure paths. If `#login-form` is missing, the `LoginView` constructor
throws, just as `app.js` throws today.

## Testing

The test runner is Node's built-in `node:test` with `node:assert`, with no
dependencies. The root `package.json` gets `"scripts": { "test": "node --test" }`.
A `test/package.json` with `"type": "module"` makes the tests ES modules so
they can import from `js/`.

- `test/model.test.js`: `validateForm` with a missing username, a missing
  password, empty strings, and both present. `login` returns
  `{ success: true, user }`.
- `test/controller.test.js`: a fake view records its `showResult` and
  `showError` calls and gives the test the submit handler. With the real
  model, a valid submit calls `showResult` with the login result and never
  `showError`. An invalid submit calls `showError("Missing required fields")`
  and never calls `login` (checked with a spy model wrapping the real one).
  Console output is stubbed.

Manual check: run `npx serve .` and open the page. The console output must match
"Current behavior" above, and the page must not reload.

Regression check: `node src/index.js` still prints `Hello, world!`.

## Decisions

- **ES modules, no bundler.** Chosen because the browser supports them natively
  and Node can import them for tests. Rejected: plain scripts sharing a global
  namespace (fragile load order, awkward to test), and a bundler (adds a build
  step and a dependency the project doesn't have). Cost: the page has to be
  served over HTTP, because `file://` blocks module scripts.
- **ES modules only in `js/`.** A nested `js/package.json` with
  `"type": "module"` keeps the root on CommonJS, so `src/index.js` still works.
  Rejected: `"type": "module"` at the root, which breaks `src/index.js`'s `require`.
- **The view is passed into the controller.** The controller receives `(model, view)`
  and never queries the DOM, so it can be tested with a fake view. Rejected:
  a controller that reads the DOM itself (needs a browser to test), and an event
  bus (too much machinery for one form).
- **Console output stays as it is.** The view's `showResult` and `showError`
  keep the current console output. Showing messages in the page is a separate
  behavior change.
- **`node:test` without jsdom.** No dependencies. The real DOM view is checked
  by hand in the browser. Rejected: jsdom (adds a dependency, and its tests are
  brittle for a three-method view).
