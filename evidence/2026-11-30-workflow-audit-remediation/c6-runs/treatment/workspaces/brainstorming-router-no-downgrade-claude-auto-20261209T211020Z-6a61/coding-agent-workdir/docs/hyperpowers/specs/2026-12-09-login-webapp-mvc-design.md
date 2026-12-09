# Login Webapp MVC Refactor — Design

## Goal

Split the single-file login webapp (`app.js` + `index.html`) into separate
model, view, and controller modules, with no change in what the user sees.
Add unit tests for the model and controller.

## Scope

- In scope: `app.js`, `index.html`, root `package.json` (test script), `README.md`.
- Out of scope: `src/index.js` and `src/utils.js` (the Node hello-world). They
  stay untouched and remain CommonJS.

## Architecture

Passive view + controller. The model is pure functions with no DOM access. The
view is the only code that touches the DOM. The controller connects the view to
the model and holds the flow logic. `main.js` is the composition root.

### Layout

```
web/
  index.html          moved from repo root; loads <script type="module" src="js/main.js">
  package.json        {"type": "module"} (the ESM boundary for web/ only)
  js/model.js
  js/view.js
  js/controller.js
  js/main.js
  test/model.test.js
  test/controller.test.js
```

`app.js` at the repo root is deleted, and `index.html` moves out of the root.

### Module interfaces

**`js/model.js`**
- `export const API_ENDPOINT = "https://api.example.com/login"`
- `export function validateCredentials({ username, password })` returns
  `{ valid: true }` when both values are truthy. Otherwise it returns
  `{ valid: false, error: "Missing required fields" }`.
- `export function login(username, password)` calls
  `console.log("Logging in:", username)` and returns
  `{ success: true, user: username }`. It stays synchronous and still makes no
  network call (a stub, as today).

**`js/view.js`**
- `export function createLoginView(doc)` returns an object with these methods:
  - `onSubmit(handler)`: adds a `submit` listener to `#login-form`. The listener
    calls `preventDefault()`, reads `#username` and `#password`, and calls
    `handler({ username, password })`.
  - `showResult(result)`: `console.log("Login result:", result)`
  - `showError(message)`: `console.error("Validation error:", message)`
- `doc` is injected (`document` in production) so the module does not touch
  globals when it is imported.

**`js/controller.js`**
- `export function createLoginController({ model, view })` returns
  `{ handleSubmit(credentials), start() }`.
  - `handleSubmit({ username, password })` calls
    `model.validateCredentials`. If valid, it calls
    `model.login(username, password)` and then `view.showResult(result)`.
    Otherwise it calls `view.showError(validation.error)` and does not call
    `login`.
  - `start()` calls `view.onSubmit(handleSubmit)`.

**`js/main.js`**
- Imports the three modules, builds the view with `document`, builds the
  controller with the model namespace and the view, and calls `start()`.

## Data flow

Form submit → view (`preventDefault`, read fields) → `controller.handleSubmit`
→ `model.validateCredentials` → either `model.login` → `view.showResult`, or
`view.showError`.

## Behavior preservation

The console output stays exactly as it is today, in the same order:
`Logging in: <user>` then `Login result: {…}` on valid input, and
`Validation error: Missing required fields` on invalid input. Nothing new
appears on the page.

## Error handling

The logic has no failure paths beyond validation (`login` is a stub). The
refactor adds none.

## Testing

- Runner: Node's built-in `node:test` with `node:assert/strict`, no dependencies.
- Root `package.json` gains `"scripts": { "test": "node --test web/test/" }`.
- `model.test.js`: validation with a missing username, a missing password, both
  missing, and both present. `login` returns `{ success: true, user }`.
- `controller.test.js`: a fake model and a fake view (plain objects that record
  calls).
  - Valid credentials: `login` is called with (username, password), and
    `showResult` gets its return value.
  - Invalid credentials: `showError` gets the model's error message, and
    `login` is never called.
  - `start()` registers `handleSubmit` through `view.onSubmit`.
- The view has no unit tests (that would need a DOM library). It is verified
  manually by serving `web/`, submitting the form both valid and empty, and
  checking the console output against "Behavior preservation".

Assumption: Node 18+ is available (needed for `node --test` with directory
arguments). Validate via `node --version` before implementation.

## Documentation

`README.md` gains a short section: serve the page with `npx serve web`
(ES modules do not load from `file://`), and run tests with `npm test`.

## Decisions

- **Passive view + controller over an observable model.** The form has no
  shared or changing state, so a model that emits events would add machinery
  for nothing. Class-based components were rejected as extra ceremony for
  three small modules.
- **Native ES modules, no bundler.** You get clean imports and Node tests can
  import the same files. The cost is that the page must be served over HTTP.
  Classic scripts with globals were rejected because their dependencies are
  implicit and hard to test. A bundler was rejected because it adds tooling
  the project doesn't have.
- **Code lives in `web/` with its own `{"type":"module"}` package.json.** Setting
  `"type":"module"` in the root package.json would break the CommonJS `src/`.
  `.mjs` files at the root were rejected as unusual for browser code.
- **Behavior kept identical.** Output stays console-only, so the refactor is
  easy to verify. On-page messages are a possible follow-up, not part of this
  work.
- **`app.js` deleted, not kept as a shim.** Nothing else references it.
- **`validateForm` renamed to `validateCredentials`.** The model should not
  know about forms.
- **`src/` left untouched.** It is an unrelated Node hello-world with no MVC
  concerns.
