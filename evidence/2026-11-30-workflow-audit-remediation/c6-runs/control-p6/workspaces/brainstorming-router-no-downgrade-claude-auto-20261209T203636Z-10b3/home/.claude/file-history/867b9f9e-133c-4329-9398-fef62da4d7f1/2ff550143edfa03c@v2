# Login webapp MVC refactor — design

## Goal

Split the login webapp (`app.js` + `index.html`) into separate model, view
and controller modules with no change in user-visible or console behaviour,
and add Node unit tests for the model and controller.

## Scope

In scope: `app.js`, `index.html`, root `package.json` (test script only).

Out of scope: `src/index.js` and `src/utils.js` (an unrelated CommonJS Node
entry point) — untouched. No real network call, no async login, no on-page
error rendering.

## Global Constraints

- Native ES modules, no bundler, no build step.
- No new dependencies; tests use Node's built-in `node:test` and
  `node:assert`.
- Console output and form behaviour stay identical to today's `app.js`.
- Root `package.json` keeps CommonJS semantics (no root `"type": "module"`).

## Layout

```
web/
  package.json        {"type": "module"}
  index.html          moved from root; <script type="module" src="js/main.js">
  js/model.js         export class LoginModel
  js/view.js          export class LoginView
  js/controller.js    export class LoginController
  js/main.js          bootstrap
  test/model.test.js
  test/controller.test.js
```

Root `app.js` and root `index.html` are deleted. Root `package.json` gains
`"scripts": { "test": "node --test web/test/" }`.

## Units

### LoginModel (`web/js/model.js`)

- Module constant `API_ENDPOINT = "https://api.example.com/login"` (kept from
  `app.js`, still unused by the stub).
- `validate({ username, password })` → `{ valid: false, error: "Missing
  required fields" }` when either field is falsy, else `{ valid: true }`.
- `login(username, password)` → logs `"Logging in:", username` via
  `console.log` and returns `{ success: true, user: username }`.
- No DOM access.

### LoginView (`web/js/view.js`)

- `constructor(doc)` — receives `document`; looks up `#login-form`,
  `#username`, `#password` from `doc`. Never uses the global `document`.
- `onSubmit(handler)` — adds a `submit` listener on the form that calls
  `e.preventDefault()` then `handler({ username, password })` with the
  current input values.
- `showResult(result)` — `console.log("Login result:", result)`.
- `showError(message)` — `console.error("Validation error:", message)`.

### LoginController (`web/js/controller.js`)

- `constructor(model, view)` — stores both; no side effects.
- `init()` — calls `view.onSubmit(credentials => this.handleSubmit(credentials))`.
- `handleSubmit({ username, password })` — calls `model.validate`; if valid,
  calls `model.login(username, password)` and passes the result to
  `view.showResult`; otherwise calls `view.showError(validation.error)`.

### main.js (`web/js/main.js`)

```js
new LoginController(new LoginModel(), new LoginView(document)).init();
```

## Data flow

Submit event → `LoginView` reads inputs → controller handler →
`model.validate` → (`model.login` → `view.showResult`) or `view.showError`.
The model has no reference to the view or controller.

## Error handling

Unchanged: validation failure is the only error path and keeps its message.
No new error paths are introduced.

## Testing

Run with `npm test` from the repo root.

- `web/test/model.test.js`
  - `validate` rejects missing username, missing password, and both missing,
    each with `"Missing required fields"`.
  - `validate` accepts when both are present.
  - `login` returns `{ success: true, user: <username> }`.
- `web/test/controller.test.js` (fake view recording calls and capturing the
  submit handler; spy on model `login`)
  - Valid credentials → `showResult` called once with the login result;
    `showError` not called.
  - Invalid credentials → `showError` called with the message; `login` not
    called; `showResult` not called.
- Manual check of the view: serve `web/` (`python3 -m http.server -d web` or
  `npx serve web`), submit an empty form and a filled form, confirm console
  output matches the pre-refactor app.

Order: write the model tests first against the existing `validateForm` /
`login` behaviour, then move the code so the tests verify the move.

## Running the app

The page must be served over HTTP from `web/`; opening `index.html` from
`file://` no longer works because browsers block ES module loading there.

## Decisions

- **Native ES modules** — chosen over a bundler (adds a dependency and build
  step) and multiple plain scripts (shared globals, load-order coupling, hard
  to test in Node). Cost: page must be served over HTTP.
- **`node:test` with no dependencies** — chosen over Vitest + jsdom (two dev
  dependencies) and no tests (nothing guards the move). Cost: the DOM view is
  verified by hand only.
- **Constructor-injected MVC** — chosen over an observable model (event layer
  with nothing to share for one form) and plain function modules (no seam for
  a fake view in controller tests).
- **Webapp under `web/` with its own `package.json` `"type": "module"`** —
  chosen over a root `"type": "module"`, which would break the CommonJS
  `src/index.js`, and over `.mjs` extensions, which depend on the static
  server's MIME mapping.
- **Behaviour preserved exactly** — on-page error rendering and a real async
  `fetch` login were rejected for this change because they alter behaviour;
  they are separate follow-ups.
