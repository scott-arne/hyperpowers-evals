# MVC Refactor of the Login Webapp

## Goal

Split the single-file login webapp (`app.js`) into separate model, view, and
controller modules, with no change in behavior visible to the user. Add unit
tests for the model and controller.

## Scope

In scope: `app.js` (deleted), `index.html` (script tag), new `app/` directory,
new `test/` directory, root `package.json` (`scripts.test` only).

Out of scope: `src/index.js` and `src/utils.js` (an unrelated Node greeting
script, left untouched), any UI change, any real network call in `login`.

## Global Constraints

- No new dependencies. No build step.
- Browser code is native ES modules loaded via `<script type="module">`.
- Tests use Node's built-in `node:test` and `node:assert/strict`.
- Console output for every submit is identical to the current `app.js`:
  same messages, same arguments, same order, same console method.

## Architecture

```
index.html ──loads──> app/main.js
                         │ wires
          ┌──────────────┼──────────────┐
          v              v              v
   app/model.js   app/controller.js   app/view.js
   (pure logic)   (uses model, view,  (all DOM access)
                   logger)
```

Dependencies point one way: the controller receives the model, view, and
logger as arguments. The model and view never import each other or the
controller. Only `main.js` imports concrete modules and wires them.

### `app/model.js`

Exports:

- `API_ENDPOINT` = `"https://api.example.com/login"` (unchanged).
- `validateForm(formData)` returns `{ valid: false, error: "Missing required fields" }`
  when `formData.username` or `formData.password` is falsy, else `{ valid: true }`.
  Logic copied unchanged from `app.js`.
- `login(username, password)` returns `{ success: true, user: username }`.
  It no longer logs; the `Logging in:` message moves to the controller.

No DOM access, no console access.

### `app/view.js`

Exports `createLoginView(doc = document)`, returning:

- `getCredentials()` returns `{ username, password }` read from the `.value`
  of `#username` and `#password`.
- `onSubmit(handler)` adds a `submit` listener to `#login-form` that calls
  `event.preventDefault()` and then `handler()` with no arguments.

The `doc` parameter is a default argument so `document` is only touched when
the function is called, never at import time.

### `app/controller.js`

Exports `createLoginController({ model, view, logger = console })`. On
creation it calls `view.onSubmit(handleSubmit)`. It also returns
`{ handleSubmit }` so tests can call it directly.

`handleSubmit()`:

1. `const { username, password } = view.getCredentials()`
2. `const validation = model.validateForm({ username, password })`
3. If valid: `logger.log("Logging in:", username)`, then
   `const result = model.login(username, password)`, then
   `logger.log("Login result:", result)`.
4. If invalid: `logger.error("Validation error:", validation.error)`.

This reproduces the exact order of console calls in the current `app.js`,
where `login()` logged `Logging in:` before returning.

### `app/main.js`

```js
import * as model from "./model.js";
import { createLoginView } from "./view.js";
import { createLoginController } from "./controller.js";

createLoginController({ model, view: createLoginView() });
```

Module scripts are deferred by default, so the form exists when this runs,
just as it did with the old script tag at the end of `<body>`.

### `app/package.json`

Contains only `{ "type": "module" }`. This makes Node treat `app/*.js` as ES
modules for the tests. The root `package.json` is not given
`"type": "module"`, because that would break the CommonJS `require` in
`src/index.js`.

### `index.html`

`<script src="app.js"></script>` becomes
`<script type="module" src="app/main.js"></script>`. Nothing else changes.

## Error Handling

Unchanged from today. Validation failure is the only error path, and it is
reported with `console.error`. `login` is a stub and cannot fail.

## Testing

Root `package.json` gains `"scripts": { "test": "node --test test/" }`.

`test/model.test.mjs`:

- `validateForm` with a missing username, a missing password, both missing
  (each invalid with the exact error string), and both present (valid).
- `login("alice", "pw")` deep-equals `{ success: true, user: "alice" }`.

`test/controller.test.mjs` uses a fake view and a fake logger that records
calls:

- Fake view: `onSubmit(h)` stores `h`; `getCredentials()` returns fixed values.
- Creating the controller registers exactly one submit handler.
- Valid credentials: the logger records `["log", "Logging in:", "alice"]`, then
  `["log", "Login result:", { success: true, user: "alice" }]`, and no errors.
- Empty password: the logger records exactly
  `["error", "Validation error:", "Missing required fields"]`.
- Tests trigger the stored handler (the one registered through `onSubmit`),
  not only the returned `handleSubmit`, to prove the wiring.

The view has no unit test (about 15 lines of DOM wiring). It is checked
manually: serve the repo root with `python3 -m http.server`, open
`http://localhost:8000/`, then submit once empty and once filled in, and
compare the console output with the behavior above.

## Decisions

- **Passive view with an injected controller.** The view owns all DOM access
  and exposes `onSubmit` and `getCredentials`; the controller receives the
  model, view, and logger as arguments. Rejected: the controller reading the
  DOM directly, which is shorter but cannot be tested without a DOM.
- **Native ES modules, no bundler.** Rejected: plain scripts sharing a global
  namespace (dependencies hidden in script-tag order), and a bundler (adds
  dependencies and a build step to a project with none). Cost: the page must
  be served over HTTP, because `file://` does not load modules.
- **Nested `app/package.json` with `"type": "module"`.** Rejected: setting
  `"type": "module"` at the root (breaks `src/index.js`), and `.mjs`
  extensions for browser files (some simple static servers serve `.mjs`
  with the wrong MIME type).
- **`Logging in:` log moves from model to controller.** This keeps the model
  free of side effects. The console order is unchanged.
- **Injected logger defaulting to `console`.** Lets tests capture output
  without patching globals.
- **Behavior kept identical; no on-page messages.** Rendering messages on the
  page is a possible follow-up, not part of this refactor.
- **`src/` left untouched.** It is unrelated to the webapp.
- **`node:test` for tests.** No dependencies. Rejected: no tests, which would
  leave the refactor checked only by hand.
