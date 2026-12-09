# Login app MVC refactor

## Goal

Split the login webapp (`app.js`, loaded by `index.html`) into separate model,
view and controller modules. This is a pure refactor: what the user sees and
the console output stay the same.

## Current state

- `app.js` is a single classic script containing `API_ENDPOINT`, `validateForm`,
  a stubbed `login`, and the DOM submit wiring. It reports results only via
  `console.log` / `console.error`.
- `index.html` loads it with `<script src="app.js">`. There is no build step
  and no tests.
- `src/index.js` and `src/utils.js` are an unrelated Node CommonJS "hello"
  script (`package.json` `main`). They are out of scope and stay unchanged.

## Global constraints

- No build step and no new runtime or dev dependencies.
- Browser modules load as native ES modules, so the page must be served over
  http (e.g. `npx serve`). Opening it from `file://` won't work.
- `src/` keeps working as CommonJS: `node src/index.js` prints `Hello, world!`.
- Tests use Node's built-in runner (`node --test`).

## Layout

```
index.html              <script type="module" src="app/main.js"></script>
app/
  package.json          {"type": "module"}
  model.js
  view.js
  controller.js
  main.js
  test/
    model.test.js
    controller.test.js
app.js                  deleted
src/                    unchanged
package.json            "scripts": {"test": "node --test app/test/"}
```

`app/package.json` scopes ES-module treatment to `app/`, so Node reads
`app/**/*.js` as ES modules while the root and `src/` stay CommonJS.

## Modules

### model.js (no DOM access)

- `export const API_ENDPOINT = "https://api.example.com/login"`
- `export function validateForm({ username, password })` returns `{ valid: true }`
  or `{ valid: false, error: "Missing required fields" }` when either field is
  falsy. The logic is the same as today.
- `export function login(username, password)` runs
  `console.log("Logging in:", username)` and returns
  `{ success: true, user: username }`. It is the same stub as today.

### view.js (all DOM access)

`export function createLoginView(doc = document)` returns:

- `getCredentials()` returns `{ username, password }` from the values of
  `#username` and `#password`.
- `onSubmit(handler)` adds a `submit` listener on `#login-form` that calls
  `event.preventDefault()` and then `handler()`.
- `showResult(result)` runs `console.log("Login result:", result)`.
- `showError(message)` runs `console.error("Validation error:", message)`.

### controller.js

`export function createLoginController({ model, view })` calls
`view.onSubmit(handleSubmit)`, where `handleSubmit`:

1. `const { username, password } = view.getCredentials()`
2. `const validation = model.validateForm({ username, password })`
3. If `validation.valid`: `view.showResult(model.login(username, password))`.
   Otherwise: `view.showError(validation.error)`.

The controller imports neither the model nor the view. Both are passed in.

### main.js

```js
import * as model from "./model.js";
import { createLoginView } from "./view.js";
import { createLoginController } from "./controller.js";

createLoginController({ model, view: createLoginView() });
```

## Behavior and error handling

- Console messages keep the same text and order as today.
- `login`, `validateForm` and `API_ENDPOINT` are no longer globals on
  `window`, because module scope isn't global. Nothing in the repo uses them
  as globals.
- No new error handling. Nothing in the flow throws today.

## Testing

- `app/test/model.test.js`:
  - `validateForm`: valid input; missing username; missing password; empty
    strings for both
  - `login`: returns `{ success: true, user }`
- `app/test/controller.test.js` uses a fake view that records calls and
  captures the `onSubmit` handler, plus a stub model that counts calls:
  - Valid credentials: `login` is called with the username and password, and
    `showResult` gets its return value. `showError` is not called.
  - Missing fields: `showError("Missing required fields")` is called and
    `login` is never called.
- Manual browser check (`npx serve`, open the page): a filled-in submit and an
  empty submit give the same console output as before the refactor.
- `npm test` passes, and `node src/index.js` still prints `Hello, world!`.
- README gets short "Run" (`npx serve`) and "Test" (`npm test`) notes.

## Decisions

- **Native ES modules, no bundler.** Chosen because the project has no
  tooling. A bundler (works from `file://`) and ordered plain scripts (implicit
  globals) were rejected. The cost is that the page must be served over http.
- **MVC code lives in `app/`, not `src/`.** `src/` is an unrelated CommonJS
  Node script. Mixing module systems in one folder, or folding `greet` into
  the app, was rejected as out of scope.
- **Pure refactor, console output unchanged.** Rendering messages on the page
  was rejected for now because it bundles a behavior change into the refactor.
  It can be a follow-up.
- **Controller is handed a passive view and a pure model.** An observable
  model with view subscriptions was rejected because there is no state that
  outlives a submit. Function modules with a DOM-touching controller were
  rejected because the layers wouldn't be separate and the controller couldn't
  be tested.
- **Node built-in test runner; view checked by hand.** Vitest + jsdom
  (automated view tests) was rejected to avoid adding dev dependencies.
