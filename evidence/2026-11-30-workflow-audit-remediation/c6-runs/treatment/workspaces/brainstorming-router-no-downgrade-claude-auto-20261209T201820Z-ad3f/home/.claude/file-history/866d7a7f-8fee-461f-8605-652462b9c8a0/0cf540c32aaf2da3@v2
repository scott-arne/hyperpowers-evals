# Login page MVC refactor

## Goal

Split the login page's single script (`app.js`) into separate model, view and
controller modules, with no change in behavior. Add unit tests for the model.

## Scope

- In scope: `index.html`, `app.js`, new files under `js/` and `test/`, and
  `package.json` (a test script).
- Out of scope: `src/index.js` and `src/utils.js`, the separate Node
  hello-world. They are left as they are and must keep running with
  `node src/index.js`.

## Current state

`app.js` holds three concerns in one file:

- `API_ENDPOINT`, plus a stubbed `login(username, password)` that logs
  `"Logging in:", username` and returns `{ success: true, user: username }`.
- `validateForm(formData)`, which returns `{ valid: false, error: "Missing required fields" }`
  when the username or password is empty, and `{ valid: true }` otherwise.
- A submit listener on `#login-form` that reads `#username` and `#password`,
  validates them, and either logs `"Login result:", result` or calls
  `console.error("Validation error:", error)`.

## Architecture

Each layer is a set of plain functions that get their dependencies passed in.
The files load as native ES modules with no build step.

### `js/model.js`

- Exports `API_ENDPOINT`, `validateForm` and `login`, with the same logic and
  console output as today.
- Has no DOM access, so Node can import it directly.

### `js/view.js`

- Exports `createLoginView(doc)`, which takes a `Document` and returns:
  - `onSubmit(handler)`: adds a submit listener to `#login-form`, calls
    `preventDefault()`, then calls `handler()`.
  - `getCredentials()`: returns `{ username, password }` from the inputs.
  - `showResult(result)`: calls `console.log("Login result:", result)`.
  - `showError(message)`: calls `console.error("Validation error:", message)`.
- All DOM access and user-facing output lives in this module.

### `js/controller.js`

- Exports `createLoginController(model, view)`, which registers a submit
  handler through `view.onSubmit`. The handler:
  1. Calls `view.getCredentials()`.
  2. Calls `model.validateForm(credentials)`.
  3. If the form is valid, calls `model.login(username, password)` and then
     `view.showResult(result)`. Otherwise it calls
     `view.showError(validation.error)`.
- Never touches the DOM or the console directly.

### `js/package.json`

- Contains `{ "type": "module" }`, so Node treats only the files in `js/` as
  ES modules. The root `package.json` stays CommonJS, so `src/` still works.

### `app.js` (entry point)

- Imports the three modules and wires them together:
  `createLoginController(model, createLoginView(document))`.
- Contains no other logic.

### `index.html`

- The only change is the script tag, which becomes
  `<script type="module" src="app.js"></script>`.

## Data flow

1. The user submits the form.
2. The view's listener calls `preventDefault()` and then the controller's
   handler.
3. The controller asks the view for the credentials and asks the model to
   validate them.
4. If they are valid, the controller calls `model.login` and passes the result
   to `view.showResult`. Otherwise it passes the error to `view.showError`.

## Error handling

The only error path is the existing one: failed validation shows
`Validation error: Missing required fields` in the console. The stubbed
`login` cannot fail, so no new error handling is added.

## Testing

- `test/model.test.mjs` uses `node:test` and `node:assert/strict` to cover:
  - `validateForm` with an empty username: invalid, with the existing error
    message.
  - `validateForm` with an empty password: invalid.
  - `validateForm` with both fields filled: `{ valid: true }`.
  - `login` returns `{ success: true, user: <username> }`.
- `package.json` gets `"scripts": { "test": "node --test test/" }`. Node is
  v26 locally, which supports running every test file in a directory.
- Manual browser check:
  1. Serve the repo root (for example with `npx serve`). Browsers block ES
     modules loaded over `file://`.
  2. Submit an empty form and confirm the console shows
     `Validation error: Missing required fields`.
  3. Submit a filled form and confirm the console shows `Logging in: <name>`
     and then `Login result: {success: true, user: <name>}`.
  4. Confirm the page does not reload in either case.
- Regression check: `node src/index.js` still prints `Hello, world!`.

## Decisions

- **Login page only.** Only the login page is restructured. Rejected applying
  MVC to `src/` because it has a single `greet()` function and no
  model/view/controller concerns to separate.
- **Native ES modules, no bundler.** The files load through
  `<script type="module">` and `import`/`export`. Rejected plain script tags
  (the dependencies stay implicit in shared globals) and a bundler (tooling
  this small app doesn't need yet). Cost: the page must be served over HTTP
  rather than opened from `file://`.
- **Behavior stays identical.** Output stays in the console. Rejected showing
  messages on the page in this change, to keep the refactor easy to verify.
  Because the view owns all output, that change can be made later in one file.
- **Factory functions with dependencies passed in.** Rejected ES classes
  (the same structure with more ceremony) and an observer model that emits
  events (overbuilt for one form with no shared state).
- **A nested `js/package.json` sets the module type.** Rejected setting
  `"type": "module"` in the root `package.json`, which would break the
  CommonJS `src/index.js`. Rejected `.mjs` file extensions, which depend on
  the web server sending the right MIME type for `.mjs`.
- **The entry point stays at `app.js`.** Keeping the name means `index.html`
  changes by one attribute.
- **Unit tests cover the model only.** The controller and view are checked by
  hand in the browser. Rejected controller tests with a fake view as more
  than this change needs.
