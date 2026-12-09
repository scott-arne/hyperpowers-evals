# Login page MVC refactor: design

## Goal

Split the login page's single `app.js` into separate model, view and controller
modules. Behavior stays exactly the same. The model and controller get unit
tests that run in Node without a browser.

## Scope

In scope: `app.js`, `index.html`, `package.json`, `README.md` (a short Running
section), plus new files under `js/` and `test/`.

Out of scope: `src/index.js` and `src/utils.js`. They are a separate Node
"greet" demo with no UI and stay CommonJS and unchanged. Showing messages on
the page is also out of scope, since it would change behavior.

## Global Constraints

- Native browser ES modules. No bundler, no build step, no runtime dependencies.
- Tests use Node's built-in runner (`node --test`). No test dependencies.
- `src/` must keep working as CommonJS (`node src/index.js` still prints
  `Hello, world!`).
- Console output must match the current `app.js` exactly.

## Current state

`app.js` (loaded by `index.html` as a classic `<script>`) contains:

- `API_ENDPOINT` constant.
- `login(username, password)`: logs `Logging in: <username>` and returns
  `{ success: true, user: username }`.
- `validateForm(formData)`: returns
  `{ valid: false, error: "Missing required fields" }` if either field is
  falsy, otherwise `{ valid: true }`.
- A `submit` listener on `#login-form`. It prevents default, reads `#username`
  and `#password`, validates, and either logs `Login result:` with the
  login result or calls `console.error("Validation error:", error)`.

## Design

### Files

| File | Role |
|------|------|
| `js/model.js` | Exports `API_ENDPOINT`, `validateForm({ username, password })` and `login(username, password)`, moved from `app.js` with identical behavior. No DOM access. |
| `js/view.js` | Exports `createLoginView(doc = document)`. The only module that touches the DOM. |
| `js/controller.js` | Exports `createLoginController({ model, view })`. |
| `js/main.js` | Entry point. Imports the three modules and builds them against the real `document`. |
| `js/package.json` | `{ "type": "module" }`, so Node treats `js/*.js` as ES modules without changing how the root package loads `src/`. |
| `index.html` | Replaces `<script src="app.js">` with `<script type="module" src="js/main.js">`. |
| `app.js` | Deleted. |
| `test/model.test.mjs` | Model unit tests. |
| `test/controller.test.mjs` | Controller unit tests. |
| `package.json` | Adds `"scripts": { "test": "node --test" }`. No `"type"` field. |

### View interface (passive view)

`createLoginView(doc = document)` looks up `#login-form`, `#username` and
`#password` once. If any of them is missing, it throws
`Error("Login view: missing element #<id>")`. It returns:

- `getCredentials()` returns `{ username, password }` from the input values.
- `onSubmit(handler)` adds a `submit` listener that calls
  `event.preventDefault()` and then `handler()`.
- `showResult(result)` calls `console.log("Login result:", result)`.
- `showError(message)` calls `console.error("Validation error:", message)`.

### Controller

`createLoginController({ model, view })` calls `view.onSubmit(handleSubmit)`
once, when it is created, and returns `{ handleSubmit }` so tests can call the
handler directly.

`handleSubmit()`:

1. `const credentials = view.getCredentials()`
2. `const validation = model.validateForm(credentials)`
3. If `validation.valid`, call `model.login(credentials.username, credentials.password)`
   and pass its return value to `view.showResult`.
4. Otherwise call `view.showError(validation.error)` and do not call `login`.

The controller never touches `document` or `console`.

### Data flow

User submits the form → view's listener prevents default → controller's
`handleSubmit` → view `getCredentials` → model `validateForm` → model `login`
→ view `showResult`, or view `showError`.

### Error handling

- Validation failures go through `view.showError`, with the same message and
  console output as today.
- `login` is a stub that cannot fail, so there are no new error paths.
- If an element the view needs is missing, it throws as soon as the view is
  created, with an error that names the element.

### Running the app

Browsers block ES modules loaded over `file://`, so the page must be served
over HTTP, for example with `npx serve .`, then opened at the printed URL. The
README gets a short "Running" section that says this and explains `npm test`.

## Testing

`npm test` runs `node --test`, which finds `test/*.test.mjs` through its
default patterns (Node 26 is installed).

`test/model.test.mjs`:
- `validateForm` returns `{ valid: false, error: "Missing required fields" }`
  for a missing username, a missing password, and both missing.
- `validateForm` returns `{ valid: true }` when both are present.
- `login("alice", "pw")` returns `{ success: true, user: "alice" }`.

`test/controller.test.mjs` uses a fake view (records calls and serves set
credentials) and the real model with `login` wrapped in a spy:
- Creating the controller registers exactly one submit handler with the view.
- Valid credentials call `login` with them and pass its return value to
  `showResult`. `showError` is not called.
- Empty credentials call `showError("Missing required fields")`. `login` and
  `showResult` are not called.

Manual check (the view has no unit tests): serve the page and confirm that a
valid submit logs `Logging in: <user>` and then `Login result: {...}`, that an
empty submit logs `Validation error: Missing required fields`, and that the
page does not reload in either case. Also confirm `node src/index.js` still
prints `Hello, world!`.

## Decisions

- **Native ES modules:** chosen over plain scripts sharing a global namespace
  (manual load order, hard to test in Node) and over adding a bundler (a new
  dependency and build step for a repo with neither). The cost is that the page
  must be served over HTTP.
- **Passive view wiring:** chosen over an observer-based model (state plus
  change events, more parts than one form needs) and over plain functions
  where the controller reads the DOM directly (hard to test without jsdom).
  The controller depends only on the view's four methods, so tests can use a
  plain fake.
- **Node's built-in test runner:** chosen over Vitest (adds a dependency; its
  jsdom support for view tests isn't needed) and over no tests (nothing would
  prove behavior was preserved).
- **ES modules scoped by `js/package.json`:** chosen over `"type": "module"` in
  the root `package.json`, which would break `src/index.js` (`require`), and
  over converting `src/` to ES modules, which is outside the requested scope.
- **Console-only output kept:** showing messages on the page was rejected for
  this change because it alters behavior. The view interface makes it a small
  follow-up.
