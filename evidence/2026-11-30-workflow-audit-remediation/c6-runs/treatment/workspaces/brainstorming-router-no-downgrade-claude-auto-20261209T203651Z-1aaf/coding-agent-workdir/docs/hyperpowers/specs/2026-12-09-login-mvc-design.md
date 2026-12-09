# Login page MVC refactor — design

## Goal

Split the browser login page (`app.js` + `index.html`) into separate model,
view and controller modules. This is a pure refactor: what the user sees and
what the console prints stay exactly as they are today.

## Scope

In scope: `app.js`, `index.html`, new files under `js/` and `test/`, a `test`
script in `package.json`, and a README note.

Out of scope: `src/index.js`, `src/utils.js` and the `main` field in
`package.json`. That Node hello-world is unrelated to the login page and stays
CommonJS, unchanged.

## Current behavior to preserve

On submit of `#login-form`:

1. The default form submission is prevented.
2. The values of `#username` and `#password` are read.
3. If either is empty, `console.error("Validation error:", "Missing required fields")`.
4. Otherwise `console.log("Logging in:", username)`, then
   `console.log("Login result:", { success: true, user: username })`.

## Layout

```
index.html            <script type="module" src="app.js"></script>
app.js                entry point: builds model, view, controller; calls controller.init()
js/package.json       {"type": "module"}
js/model.js           export class LoginModel
js/view.js            export class LoginView
js/controller.js      export class LoginController
test/model.test.mjs
test/controller.test.mjs
package.json          adds "scripts": { "test": "node --test" }
```

## Components

### LoginModel (`js/model.js`)

No DOM access.

- `API_ENDPOINT` is exported as a module-level constant,
  `"https://api.example.com/login"`.
- `validate({ username, password })` returns `{ valid: true }`, or
  `{ valid: false, error: "Missing required fields" }` when either value is
  falsy.
- `login(username, password)` logs `"Logging in:", username` and returns
  `{ success: true, user: username }`. It stays a synchronous stub, as it is
  today.

### LoginView (`js/view.js`)

The only module that touches the DOM.

- `constructor(root)`: `root` is anything with `getElementById` (`document`
  in the app).
- `getCredentials()` returns `{ username, password }` read from `#username`
  and `#password`.
- `onSubmit(handler)` adds a submit listener to `#login-form` that calls
  `event.preventDefault()` and then `handler()`.
- `showResult(result)` runs `console.log("Login result:", result)`.
- `showError(message)` runs `console.error("Validation error:", message)`.

### LoginController (`js/controller.js`)

- `constructor(model, view)` stores both.
- `init()` calls `view.onSubmit(() => this.handleSubmit())`.
- `handleSubmit()` gets the credentials from the view and calls
  `model.validate`. If valid, it calls `model.login` and then
  `view.showResult(result)`. Otherwise it calls `view.showError(validation.error)`.

### Entry point (`app.js`)

```js
import { LoginModel } from "./js/model.js";
import { LoginView } from "./js/view.js";
import { LoginController } from "./js/controller.js";

new LoginController(new LoginModel(), new LoginView(document)).init();
```

## Data flow

Submit → `LoginView` (preventDefault) → `LoginController.handleSubmit` →
`LoginModel.validate` / `LoginModel.login` → `LoginController` →
`LoginView.showResult` / `showError`.

## Error handling

Same as today: validation failures go to `view.showError`. No new error
paths are added. `login` cannot fail while it is a stub.

## Testing

Uses Node's built-in `node:test` and `node:assert`, with no dependencies. Run
with `npm test` (`node --test`, which finds the `test/*.test.mjs` files).

- `test/model.test.mjs`: missing username is invalid with the error message;
  missing password is invalid; both present is valid; `login` returns
  `{ success: true, user }`.
- `test/controller.test.mjs`: uses a fake view that records calls and returns
  set credentials, and a fake model that records calls.
  - `init()` registers a submit handler with the view.
  - Valid credentials: `login` is called with them, and `showResult` gets the
    model's return value.
  - Invalid credentials: `showError` gets the validation error, and `login`
    is never called.
- `LoginView` has no unit tests, because that would need a DOM library. It is
  checked with a manual smoke test: serve the repo root (`npx serve`), open
  the page, submit it empty and then filled in, and confirm the console output
  matches "Current behavior to preserve".

## Success criteria

- `npm test` passes.
- The manual smoke test shows the same console output as before the refactor.
- `src/` and the `main` field in `package.json` are unchanged.
- The README says the page has to be served over HTTP.

## Decisions

- **Login page only.** The MVC split applies to `app.js`/`index.html`. Folding
  in the Node hello-world was rejected because it has no UI or state to
  separate.
- **Native ES modules.** `<script type="module">` with import/export.
  Plain shared-global script tags were rejected because the modules would only
  be separate by convention. A bundler was rejected because it adds a
  dependency and config for three files. Cost: the page no longer works from
  `file://`.
- **Behavior unchanged.** Results and errors stay console-only, which keeps
  the refactor easy to verify. Rendering messages on the page was rejected for
  this change.
- **Classes with constructor injection.** Chosen so tests can swap in fakes.
  Plain function modules were rejected because the view would depend on the
  global `document`. An observable model was rejected as overkill for
  near-stateless code.
- **Nested `js/package.json` with `"type": "module"`.** Lets Node load the
  modules as ESM for tests while `src/` stays CommonJS. Setting `"type":
  "module"` in the root package was rejected because it would break `src/`.
- **`.mjs` test files.** Tests live outside `js/` and must be ESM to import
  the modules.
- **`app.js` stays the entry point.** It keeps the script path in
  `index.html` the same and is the composition root.
