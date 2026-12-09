# MVC Refactor of the Login Webapp — Design

## Goal

Split the single-file login page (`app.js`) into separate model, view, and
controller modules with no change in user-visible behavior, and add unit tests
that pin that behavior down.

## Scope

In scope: `app.js`, `index.html`, `package.json` (test script only), README
note, new `js/` and `test/` directories.

Out of scope: `src/index.js` and `src/utils.js` (an unrelated CommonJS Node
greeting script). They stay untouched and must keep running with
`node src/index.js`.

## Global Constraints

- Browser code uses native ES modules (`import`/`export`); no bundler, no new
  runtime or dev dependencies.
- Tests use Node's built-in `node:test` and `node:assert`.
- The root `package.json` does not gain `"type": "module"` (it would break the
  CommonJS `src/` script).
- Behavior is preserved exactly: same validation rule, same error message
  (`"Missing required fields"`), same `login` stub return value, same console
  output on success and failure.

## Architecture

```
index.html ──<script type="module">──> js/main.js
                                         │ creates
                     ┌───────────────────┼───────────────────┐
                     v                   v                   v
                js/model.js  <──  js/controller.js  ──>  js/view.js ──> DOM
```

The controller depends on the model and view through injected objects; the
model knows nothing of the DOM or view; the view knows nothing of the model.

### `js/model.js`

Exports:

- `API_ENDPOINT` — `"https://api.example.com/login"` (unchanged).
- `validateForm(formData)` — returns `{ valid: false, error: "Missing required
  fields" }` if `username` or `password` is falsy, else `{ valid: true }`.
- `login(username, password)` — logs `"Logging in:", username` and returns
  `{ success: true, user: username }` (stub, unchanged).

No DOM access.

### `js/view.js`

Exports `createLoginView(doc = document)`, returning:

- `getCredentials()` — returns `{ username, password }` read from
  `#username` and `#password` values.
- `onSubmit(handler)` — attaches a `submit` listener to `#login-form` that
  calls `event.preventDefault()` then `handler()`.
- `showResult(result)` — `console.log("Login result:", result)`.
- `showError(message)` — `console.error("Validation error:", message)`.

The `doc` parameter exists so the view can be constructed against a fake
document; the default reads the global `document`.

### `js/controller.js`

Exports `createLoginController({ model, view })`. On construction it calls
`view.onSubmit(handleSubmit)`, where `handleSubmit`:

1. `const { username, password } = view.getCredentials()`
2. `const validation = model.validateForm({ username, password })`
3. If valid: `view.showResult(model.login(username, password))`.
   Otherwise: `view.showError(validation.error)`.

Returns `{ handleSubmit }` so tests can trigger a submission directly.

### `js/main.js`

Imports the three modules, builds the view with the real `document`, and
calls `createLoginController({ model, view })`, where `model` is the
namespace import of `js/model.js`.

### `js/package.json`

Contains `{ "type": "module" }` so Node treats files under `js/` as ES modules
when tests import them, without affecting `src/`.

### `index.html`

`<script src="app.js"></script>` becomes
`<script type="module" src="js/main.js"></script>`. Markup is otherwise
unchanged.

### Removed

`app.js` is deleted.

## Data Flow

Submit event → view (`preventDefault`, invokes handler) → controller reads
credentials from view → model validates → on success model `login` → controller
passes result to `view.showResult`; on failure controller passes error to
`view.showError`.

## Error Handling

The only error path is validation failure, handled as today (console error).
`login` is a stub that cannot fail; no new error handling is added.

## Testing

- `package.json` gains `"scripts": { "test": "node --test" }`.
- Test files use the `.mjs` extension so they load as ES modules regardless of
  the root `package.json` type.
- `test/model.test.mjs`:
  - `validateForm` with missing username → invalid, exact error message.
  - missing password → invalid.
  - both present → `{ valid: true }`.
  - `login` returns `{ success: true, user }`.
- `test/controller.test.mjs`, using a fake view that records calls and a fake
  model (or the real model where useful):
  - valid credentials → `login` called with them, `showResult` receives its
    return value, `showError` not called.
  - invalid credentials → `showError("Missing required fields")`, `login` not
    called.
  - construction registers a handler via `view.onSubmit`.
- The view is thin DOM glue and is verified manually: serve the directory
  (`npx serve .`), submit empty and filled forms, confirm console output
  matches the pre-refactor app.
- `node src/index.js` still prints `Hello, world!`.

## Documentation

README gains a short "Running" section: serve the directory over HTTP (ES
modules do not load from `file://`) and run tests with `npm test`.

## Decisions

- **Native ES modules over plain scripts or a bundler.** Chosen for explicit
  imports and independent testability with no tooling. Rejected plain script
  tags (implicit globals, harder to test) and a bundler (new dependency and
  build step for a three-function app). Cost accepted: the page must be served
  over HTTP.
- **Scoped `js/package.json` instead of root `"type": "module"`.** Keeps the
  CommonJS `src/` script working. Rejected converting `src/` to ESM because it
  is out of scope.
- **Dependency injection into the controller.** The controller receives
  `model` and `view` rather than importing them, so tests can use fakes.
  Rejected direct imports, which would require module mocking.
- **No jsdom; view tested manually.** The view holds no logic beyond DOM
  reads and console calls. Rejected adding jsdom as a dev dependency for that
  little coverage.
- **Preserve console-based output.** `showResult`/`showError` keep the
  current console logging so the refactor changes structure only. Rendering
  messages into the page is a separate feature.
