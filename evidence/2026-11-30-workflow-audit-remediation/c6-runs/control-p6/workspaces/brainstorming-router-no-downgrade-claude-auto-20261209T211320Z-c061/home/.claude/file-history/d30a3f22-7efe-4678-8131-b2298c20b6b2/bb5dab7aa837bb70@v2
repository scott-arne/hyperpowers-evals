# Login webapp MVC refactor — design

## Goal

Split `app.js`, the login webapp that `index.html` loads, into separate model, view and controller modules without changing what the app does. Today one file holds validation, the stubbed login call and the DOM wiring. After the refactor, each concern lives in its own module and only the view touches the DOM.

## Scope

In scope: `app.js`, `index.html`, a new `web/` directory, new tests, and a `test` script in the root `package.json`.

Out of scope: `src/index.js` and `src/utils.js`, the unrelated CommonJS greeting program. They stay unchanged, and so does `package.json`'s `main` field. No new user-facing behaviour.

## Global Constraints

- Native ES modules, no bundler and no build step. Because browsers block module scripts loaded over `file://`, the page must be served over HTTP (e.g. `npx serve`).
- No new runtime or dev dependencies. Tests use `node:test` and `node:assert` (Node 26 is installed).
- Console output must match the current app message for message.

## Layout

```
web/
  package.json   { "type": "module" }   (makes only web/ ESM for Node; browsers ignore it)
  model.js
  view.js
  controller.js
  main.js
test/
  model.test.mjs
  controller.test.mjs
index.html       <script type="module" src="web/main.js"></script>
app.js           deleted
```

Test files use `.mjs` because the root `package.json` has no `"type"`, so root `.js` files are CommonJS. `node --test` finds `**/*.test.mjs` by default.

## Module contracts

### `web/model.js`

Imports nothing. Never touches `document` or `console`.

- `export const API_ENDPOINT = "https://api.example.com/login"`
- `export function validateCredentials({ username, password })` returns `{ valid: false, error: "Missing required fields" }` if either value is falsy, and `{ valid: true }` otherwise. Same logic as the current `validateForm`.
- `export function login(username, password)` returns `{ success: true, user: username }`. Still a stub. The `console.log("Logging in:", username)` that the current stub contains moves to the controller.

### `web/view.js`

The only module that reads `document` or reports outcomes to the console.

`export function createLoginView(root = document)` looks up `#login-form`, `#username` and `#password` in `root` and returns:

- `getCredentials()` returns `{ username, password }` from the input values.
- `onSubmit(handler)` adds a `submit` listener that calls `e.preventDefault()` and then `handler()`.
- `showResult(result)` calls `console.log("Login result:", result)`.
- `showError(message)` calls `console.error("Validation error:", message)`.

If `#login-form` is missing, `onSubmit` throws a `TypeError`, just as `app.js` does today.

### `web/controller.js`

Imports nothing. The model and view are passed in.

`export function createLoginController({ model, view })` registers `handleSubmit` through `view.onSubmit` and returns `{ handleSubmit }`.

`handleSubmit()`:
1. `const { username, password } = view.getCredentials()`
2. `const validation = model.validateCredentials({ username, password })`
3. If invalid: `view.showError(validation.error)` and return.
4. Otherwise: `console.log("Logging in:", username)`, `const result = model.login(username, password)`, `view.showResult(result)`.

### `web/main.js`

```js
import * as model from "./model.js";
import { createLoginView } from "./view.js";
import { createLoginController } from "./controller.js";

createLoginController({ model, view: createLoginView() });
```

## Data flow

Submit event → the view's listener calls `preventDefault` → `controller.handleSubmit()` → `view.getCredentials()` → `model.validateCredentials()` → either `view.showError()`, or a log line, then `model.login()`, then `view.showResult()`.

The console sequence matches today's exactly:
- Empty field: `Validation error: Missing required fields` (console.error).
- Both fields filled: `Logging in: <username>`, then `Login result: { success: true, user: <username> }`.

## Error handling

Nothing new. This is a refactor that preserves behaviour, and the failure modes stay as they are.

## Testing

Root `package.json` gains `"scripts": { "test": "node --test" }`.

- `test/model.test.mjs` checks:
  - `validateCredentials` with a missing username → invalid, with the error message
  - with a missing password → invalid
  - with both present → `{ valid: true }`
  - `login("alice", "pw")` → `{ success: true, user: "alice" }`
- `test/controller.test.mjs` uses a fake view that records calls and holds preset credentials, plus the real model:
  - creating the controller registers a handler through `onSubmit`
  - invalid credentials → `showError("Missing required fields")`, `showResult` not called
  - valid credentials → `showResult({ success: true, user })`, `showError` not called
  - Suppress or ignore the `console.log` from the controller in tests. Don't assert on it.
- The view is checked by hand: run `npx serve .`, open the page, submit it empty and then filled in, and confirm the console output matches the Data flow section.

## Decisions

- **ES modules, no bundler.** Chosen: native `<script type="module">`. Rejected: plain scripts with globals (nothing enforces the boundaries, load order matters, hard to test in Node) and a bundler (adds tooling to a project that has none). Cost: the page must be served over HTTP.
- **Function modules with injection.** Chosen: pure model functions, a view factory, and a controller factory that receives `{ model, view }`. Rejected: classes (boilerplate and `this` binding with no state to hold) and an observable model (an event system and state the app doesn't need).
- **Behaviour preserved exactly.** Chosen: console-only output, unchanged. Rejected: on-page messages, which would be a feature mixed into the refactor. The view's `showResult`/`showError` are the place to add on-page messages later.
- **`src/` left alone.** Chosen: don't touch the greeting program. Rejected: folding `greet()` into the webapp, which would change behaviour nobody asked for.
- **ESM scoped by `web/package.json`.** Chosen: a nested `{ "type": "module" }`. Rejected: root `"type": "module"`, which would break `src/index.js`'s `require`.
- **No automated view tests.** Chosen: a manual browser check. Rejected: jsdom, a dependency to test about 15 lines of DOM wiring.
- **"Logging in:" trace moves to the controller.** Chosen: the controller logs it, so the model stays free of side effects. Rejected: keeping it in the model's `login` stub.
