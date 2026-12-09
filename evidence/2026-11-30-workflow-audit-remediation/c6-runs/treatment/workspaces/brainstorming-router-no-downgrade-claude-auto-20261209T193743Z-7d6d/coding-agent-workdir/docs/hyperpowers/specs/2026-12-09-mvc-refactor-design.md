# MVC Refactor of the Login Webapp — Design

## Goal

Split the login webapp, currently all in `app.js`, into separate model, view
and controller modules with explicit boundaries. Observable behavior stays
identical: same console output, nothing new on the page.

## Scope

In scope: `app.js`, `index.html`, a new `app/` directory, a new `test/`
directory, and a `test` script in the root `package.json`.

Out of scope: `src/index.js` and `src/utils.js` (an unrelated Node script),
on-page feedback messages, a real HTTP call in `login`, and any bundler or
dependency.

## Current state

`app.js` is loaded by `index.html` as a classic script. It defines
`API_ENDPOINT`, `login(username, password)` (a stub that logs
`"Logging in:", username` and returns `{ success: true, user: username }`),
`validateForm(formData)` (returns `{ valid: false, error: "Missing required fields" }`
if either field is falsy, otherwise `{ valid: true }`), and a submit listener on
`#login-form` that reads `#username` and `#password`, validates, then logs
`"Login result:", result` or errors `"Validation error:", error`.

## Architecture

The controller is handed both the model and the view. Flow is one-way:
view reports a submit → controller asks the model → controller tells the view
what to display.

```
index.html ──loads──▶ app/main.js
                         │ builds
          ┌──────────────┼──────────────┐
          ▼              ▼              ▼
     app/model.js   app/view.js   app/controller.js
     (pure logic)   (DOM only)    (wires the two)
```

### `app/model.js`

- Exports `API_ENDPOINT`, `validateForm(formData)`, `login(username, password)`.
- Bodies moved verbatim from `app.js`, including the `console.log("Logging in:", username)` stub line.
- No DOM access. Importable from Node.

### `app/view.js`

- Exports `createLoginView(doc = document)` returning:
  - `onSubmit(handler)`: adds a `submit` listener to `#login-form` that calls
    `preventDefault()`, reads `#username` and `#password` values, and calls
    `handler({ username, password })`.
  - `showResult(result)`: `console.log("Login result:", result)`.
  - `showError(message)`: `console.error("Validation error:", message)`.
- The only module that touches the DOM. The `doc` parameter is a test seam;
  production passes nothing.

### `app/controller.js`

- Exports `createLoginController({ model, view })` returning `{ start() }`.
- `start()` calls `view.onSubmit(handleSubmit)`, where `handleSubmit({ username, password })`:
  1. `const validation = model.validateForm({ username, password })`
  2. if valid: `view.showResult(model.login(username, password))`
  3. otherwise: `view.showError(validation.error)`
- No DOM access and no direct console output.

### `app/main.js`

- Imports the three modules, calls
  `createLoginController({ model, view: createLoginView() }).start()`.
  `model` is the namespace import `import * as model from "./model.js"`.

### `app/package.json`

- Contents: `{ "type": "module" }`. Lets Node load `app/*.js` as ES modules in
  tests without changing the root package, whose `src/` script is CommonJS.

### `index.html`

- `<script src="app.js"></script>` becomes
  `<script type="module" src="app/main.js"></script>`. Nothing else changes.

### `app.js`

- Deleted; its contents now live in `app/`.

## Error handling

Unchanged from today: validation failure is reported through
`view.showError`; `login` cannot fail (stub). No new error paths.

## Testing

- Runner: Node's built-in `node:test` with `node:assert/strict`. Root
  `package.json` gains `"scripts": { "test": "node --test" }`; no dependencies.
- `test/model.test.mjs`:
  - missing username → `{ valid: false, error: "Missing required fields" }`
  - missing password → same
  - both present → `{ valid: true }`
  - `login("alice", "pw")` → `{ success: true, user: "alice" }`
- `test/controller.test.mjs`, using a fake view that records the handler passed
  to `onSubmit` and every `showResult` / `showError` call, plus the real model:
  - valid submit → `showResult` called once with `{ success: true, user: "alice" }`, `showError` not called
  - invalid submit → `showError` called once with `"Missing required fields"`, `showResult` not called
- View: manual check. Serve the repo root over http (e.g.
  `python3 -m http.server`), open `index.html`, submit an empty form and a
  filled form, and confirm the console lines match the pre-refactor output.

## Decisions

- **Controller-wires-model-and-view over observer-style MVC.** The controller
  receives model and view and drives both. An observer design (model emits
  events, view subscribes) was rejected: the app has no state to observe, so
  the event plumbing would be unused weight.
- **Native ES modules over classic scripts or a bundler.** Explicit
  imports/exports with no build step. Classic scripts with globals were
  rejected for implicit dependencies; a bundler was rejected as a new build
  step and dependency. Cost: the page must be served over http, since module
  scripts do not load from `file://`.
- **Behavior kept identical.** Console output only, no on-page messages.
  Rejected bundling visible UI changes into the refactor because it makes the
  refactor harder to verify; on-page feedback can follow separately.
- **`node:test` for model and controller, manual check for the view.**
  Rejected jsdom view tests to avoid adding a dev dependency; rejected
  no-tests because nothing would guard the new module boundaries.
- **Nested `app/package.json` with `"type": "module"`.** Rejected setting
  `"type": "module"` at the root because it would break the CommonJS
  `src/index.js`; rejected `.mjs` app files because some static servers
  serve `.mjs` with the wrong MIME type.
- **`src/` left untouched.** It is an unrelated Node script; folding it in or
  deleting it was rejected as out of scope.
