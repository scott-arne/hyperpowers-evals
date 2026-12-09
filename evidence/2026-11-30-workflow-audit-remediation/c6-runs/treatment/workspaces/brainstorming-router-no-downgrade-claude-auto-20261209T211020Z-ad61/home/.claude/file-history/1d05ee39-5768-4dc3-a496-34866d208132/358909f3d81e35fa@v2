# Login page MVC refactor: design

## Goal

Split the browser login page's single `app.js` into separate model, view and
controller modules. This is a pure refactor: what the user sees and what reaches
the console stay exactly as they are today.

## Scope

- In scope: `index.html`, `app.js`, new `js/` modules, new tests, a test script
  in `package.json`, and a short README note.
- Out of scope: the Node `src/` greet script (`src/index.js`, `src/utils.js`).
  It has no UI and stays unchanged and CommonJS.
- Out of scope: showing messages on the page and making real network calls.

## Current behavior (must be preserved)

On form submit, with `preventDefault`:

1. Read `#username` and `#password` values.
2. If either is empty (falsy), log `console.error("Validation error:", "Missing required fields")`.
3. Otherwise, log `console.log("Logging in:", username)`, then
   `console.log("Login result:", { success: true, user: username })`.

## Architecture

All modules are ES modules under `js/`. `js/package.json` contains only
`{"type": "module"}`, so Node treats these files as ESM without changing the
root package type.

### `js/model.js` (domain logic, no DOM)

- `export const API_ENDPOINT = "https://api.example.com/login"`
- `export function validateCredentials({ username, password })` returns
  `{ valid: false, error: "Missing required fields" }` when either field is
  falsy, otherwise `{ valid: true }`.
- `export function login(username, password)` logs `"Logging in:", username`
  and returns `{ success: true, user: username }`. It is still a stub, and
  `API_ENDPOINT` is not called.

### `js/view.js` (the only module that touches the DOM)

`export function createLoginView(doc)` looks up `#login-form`, `#username` and
`#password` in `doc` and returns:

- `getCredentials()` returns `{ username, password }` from the input values.
- `onSubmit(handler)` adds a submit listener that calls `event.preventDefault()`
  and then `handler()`.
- `showLoginResult(result)` calls `console.log("Login result:", result)`.
- `showValidationError(message)` calls `console.error("Validation error:", message)`.

The module does not touch `document` when it is imported; it only uses the
`doc` passed in.

### `js/controller.js` (orchestration)

`export function createLoginController({ model, view })` registers a submit
handler through `view.onSubmit`. The handler:

1. Calls `view.getCredentials()`.
2. Calls `model.validateCredentials(credentials)`.
3. If valid, calls `model.login(username, password)` and then
   `view.showLoginResult(result)`. If invalid, calls
   `view.showValidationError(validation.error)`.

`model` is the namespace object from `import * as model from "./model.js"`.

### `js/main.js` (entry point)

Imports the three modules, calls `createLoginView(document)`, and passes the
model and view to `createLoginController`.

### `index.html`

Replace `<script src="app.js"></script>` with
`<script type="module" src="js/main.js"></script>`. Delete `app.js`.

## Data flow

DOM submit event, then view (`preventDefault`, then handler), then controller,
then model (`validateCredentials`, then `login`), then controller, then view
(`show*`), which writes to the console.

## Error handling

The only failure path is a validation failure, which is reported through
`view.showValidationError`. The login stub cannot fail, and no new error
handling is added.

## Testing

- Runner: Node's built-in test runner. The root `package.json` gains
  `"scripts": { "test": "node --test test/" }`. No dependencies are added.
- Test files use the `.test.mjs` extension so they are ESM regardless of the
  root package type.
- `test/model.test.mjs`:
  - `validateCredentials` returns invalid for a missing username, a missing
    password, and both missing.
  - `validateCredentials` returns `{ valid: true }` when both fields are present.
  - `login` returns `{ success: true, user: <username> }`.
- `test/controller.test.mjs` uses a fake view that records calls and exposes
  the registered handler:
  - Valid credentials lead to exactly one `showLoginResult` call with
    `{ success: true, user }` and no `showValidationError` call.
  - Invalid credentials lead to exactly one `showValidationError` call with
    `"Missing required fields"` and no `showLoginResult` call.
- The real DOM view is checked by hand: serve the repo root (`npx serve`),
  submit the form both empty and filled in, and compare the console output
  with the "Current behavior" section above.

## Documentation

Add a short "Run and test" section to `README.md` covering how to serve the
page (ES modules do not load over `file://`) and how to run `npm test`.

## Decisions

- **Factory functions with injected dependencies.** Chosen over classes,
  which only add `this` and `new` at this size, and over an observable model,
  which needs shared state that this page does not have. Injection lets a test
  run the controller against a fake view.
- **ES modules.** Chosen over plain script tags, which share globals and are
  awkward to test in Node. The cost is that the page must be served over HTTP
  instead of opened from disk.
- **Nested `js/package.json` with `"type": "module"`.** Chosen over setting
  `"type": "module"` in the root, which would break the CommonJS `src/` script,
  and over `.mjs` source files, which would mean unusual names for browser
  files.
- **Console output stays in the view.** Chosen over rendering messages into
  the DOM, to keep the refactor free of behavior changes. Showing messages on
  the page later only changes `js/view.js`.
- **`src/` left untouched.** It has no view to separate out, so folding it in
  would be churn with no benefit.
