# Login form MVC refactor: design

## Goal

Split the browser login form, which currently lives in one file (`app.js`), into
separate model, view and controller modules. Behavior must not change. Add unit
tests that pin that behavior down.

## Scope

In scope: `app.js`, `index.html`, `package.json` (test script), `README.md`
(how to run).

Out of scope: `src/index.js` and `src/utils.js`, the Node greeting script. It
has no UI or state and stays CommonJS and untouched.

## Global constraints

- Native ES modules, no bundler, no runtime or dev dependencies.
- Tests use Node's built-in `node:test` and `node:assert`.
- Only `js/view.js` and `js/main.js` may reference `document` or other browser
  globals.

## Architecture

Passive-view MVC. The controller sits between a pure model and a DOM view.
The model and view never import or reference each other.

```
index.html            <script type="module" src="js/main.js">
js/package.json       {"type": "module"}
js/model.js           pure logic, no browser globals
js/view.js            DOM access only
js/controller.js      connects view events to model calls
js/main.js            entry point: builds view and controller
test/model.test.mjs
test/controller.test.mjs
app.js                deleted
```

`js/package.json` makes Node treat `js/*.js` as ES modules so the tests can
import them. Because it is scoped to `js/`, `src/` stays CommonJS.

## Interfaces

### `js/model.js`

- `export const API_ENDPOINT = "https://api.example.com/login"`
- `export function validateForm({ username, password })` returns
  `{ valid: true }`, or `{ valid: false, error: "Missing required fields" }`
  when either field is falsy. Never throws.
- `export function login(username, password)` logs `"Logging in:", username`
  and returns `{ success: true, user: username }`. Synchronous stub, same as
  today.

### `js/view.js`

`export function createLoginView(root = document)` returns:

- `onSubmit(handler)` attaches a submit listener to `#login-form`. On submit
  it calls `preventDefault()`, reads `#username` and `#password`, and calls
  `handler({ username, password })`.
- `showSuccess(result)` calls `console.log("Login result:", result)`.
- `showError(message)` calls `console.error("Validation error:", message)`.

If `#login-form` is not found under `root`, `createLoginView` throws
`Error("Login form #login-form not found")`.

### `js/controller.js`

`export function createLoginController({ model, view })` registers a
submit handler through `view.onSubmit`. For each submission:

1. `const v = model.validateForm({ username, password })`
2. If `!v.valid`: `view.showError(v.error)` and stop. `login` is not called.
3. Otherwise: `view.showSuccess(model.login(username, password))`

The model and view are passed in as arguments, not imported, so tests can
pass fakes.

### `js/main.js`

```js
import * as model from "./model.js";
import { createLoginView } from "./view.js";
import { createLoginController } from "./controller.js";

createLoginController({ model, view: createLoginView() });
```

## Error handling

- The model reports validation failures as return values, not exceptions.
- The view fails fast with a clear message if the form markup is missing.
- There is no network call, so there are no network errors to handle.

## Testing

`package.json` gains `"scripts": { "test": "node --test" }`.

- `test/model.test.mjs`: missing username → invalid with the error message;
  missing password → invalid; both present → `{ valid: true }`;
  `login("alice", "x")` → `{ success: true, user: "alice" }`.
- `test/controller.test.mjs`: a fake view records the handler and its
  `showSuccess`/`showError` calls; a fake or spied model records `login`
  calls. Invalid input → `showError("Missing required fields")`, `login`
  not called. Valid input → `login` called with the credentials and
  `showSuccess` receives its result.
- The real DOM view is not unit-tested. It is checked manually once: serve
  the repo over HTTP, submit the form empty and filled, and confirm the
  console output matches the pre-refactor output.

## Running

ES modules don't load from `file://`. README gains a "Running" note: serve
the repo root with a static server (e.g. `python3 -m http.server`) and open
`http://localhost:8000/`.

## Decisions

- **Login form only.** The MVC split covers `app.js`/`index.html`. Rejected:
  also restructuring `src/` (no UI or state, so MVC would be ceremony) and
  merging the two apps (changes behavior and the entry point).
- **Native ES modules.** Rejected: plain scripts sharing a global (implicit
  load order) and a bundler (adds tooling to a project with none). Cost
  accepted: the page must be served over HTTP.
- **Passive view with the controller in the middle.** Rejected: an
  observable model (an event system for one form) and a single class with
  sections (boundaries by convention only).
- **Keep behavior identical.** Results still go to the console and `login`
  stays synchronous. Showing messages on the page or making login async
  would be features, not part of this refactor.
- **`node:test` with no dependencies.** Model and controller are tested;
  the DOM view is checked manually. Rejected: jsdom (a dependency to test a
  view that is a few lines long) and no tests (nothing would confirm
  behavior is preserved).
