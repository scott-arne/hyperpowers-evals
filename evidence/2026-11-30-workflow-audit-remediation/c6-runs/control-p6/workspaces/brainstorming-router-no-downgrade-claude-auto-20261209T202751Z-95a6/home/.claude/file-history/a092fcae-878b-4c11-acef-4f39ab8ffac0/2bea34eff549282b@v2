# MVC Refactor of the Login Page

## Goal

Split the login page in `app.js` into separate model, view and controller
modules. This is a pure refactor: what the user sees and what the console
prints stay exactly as they are today.

## Scope

- In scope: `app.js` (removed), `index.html`, root `package.json`, `README.md`,
  and a new `app/` directory.
- Out of scope: `src/index.js` and `src/utils.js`, the separate CommonJS greeting
  script. They stay untouched, and the root `package.json` keeps its CommonJS
  default so `src/` keeps working.

## Global Constraints

- ES modules in the browser, loaded via `<script type="module">`.
- No new dependencies. Tests use Node's built-in `node:test` and `node:assert`.
- Observable behavior is unchanged: the same console messages, in the same order,
  for the same inputs.

## Layout

```
app/
  package.json              {"type": "module"}   scopes ESM to app/
  model.js                  API_ENDPOINT, validateForm, login
  view.js                   createView(doc)
  controller.js             createController(model, view)
  main.js                   entry point; wires the three together
  test/model.test.js
  test/controller.test.js
index.html                  <script type="module" src="app/main.js"></script>
app.js                      deleted
package.json                adds "scripts": {"test": "node --test app/test/"}
README.md                   notes that the page must be served over http
```

## Components

### Model (`app/model.js`)

Pure logic with no DOM access. Exports:

- `API_ENDPOINT`: unchanged constant.
- `validateForm({ username, password })`: returns `{ valid: false, error: "Missing required fields" }`
  if either field is falsy, otherwise `{ valid: true }`.
- `login(username, password)`: logs `"Logging in:", username` and returns
  `{ success: true, user: username }`. It stays a synchronous stub, and the
  comment about the future POST to `API_ENDPOINT` is kept.

The function bodies move over from `app.js` unchanged.

### View (`app/view.js`)

The only module that touches the DOM. `createView(doc)` takes the document
(injected, so nothing reads the global `document`) and returns:

- `getCredentials()`: returns `{ username, password }` from `#username` and `#password`.
- `onSubmit(handler)`: attaches a submit listener to `#login-form` that calls
  `preventDefault()` and then `handler()` with no arguments. The controller
  never sees the DOM event.
- `showError(message)`: `console.error("Validation error:", message)`.
- `showSuccess(result)`: `console.log("Login result:", result)`.

Today `showError` and `showSuccess` only log to the console. If on-page
messages are wanted later, they can be added inside the view without touching
the controller.

### Controller (`app/controller.js`)

`createController(model, view)` registers a single handler with
`view.onSubmit`. On submit it:

1. calls `view.getCredentials()`;
2. calls `model.validateForm(credentials)`;
3. if valid, calls `model.login(username, password)` and then `view.showSuccess(result)`;
4. if not valid, calls `view.showError(validation.error)` and does not call `login`.

The model and view are passed in as parameters, so tests can substitute fakes.

### Entry point (`app/main.js`)

```js
import * as model from "./model.js";
import { createView } from "./view.js";
import { createController } from "./controller.js";

createController(model, createView(document));
```

## Error Handling

Nothing beyond what exists today. `login` cannot fail, so there is no try/catch
or async flow. Handling network errors belongs to the future change that
replaces the stub with a real POST.

## Testing

- `app/test/model.test.js`: missing username → invalid with the error message;
  missing password → invalid; both present → valid; `login` returns
  `{ success: true, user }`.
- `app/test/controller.test.js`: a fake view records `onSubmit`, `showError` and
  `showSuccess` calls and returns canned credentials; a stub model records calls.
  A valid submit leads to `showSuccess` with the login result. An invalid submit
  leads to `showError` with the validation message, and `login` is never called.
- The view gets no automated tests, because that would need jsdom. Instead it is
  checked by hand: serve the page (for example `npx serve .`), submit it empty
  and then with both fields filled, and compare the console output with the
  pre-refactor `app.js`.
- `npm test` runs `node --test app/test/`.

## Decisions

- **ES modules over plain scripts or a bundler.** The user chose ES modules.
  Imports are explicit and the model and controller can be tested in Node with
  no DOM. Plain scripts with a global namespace were rejected because their
  dependencies are implicit. CommonJS plus a bundler was rejected because it
  needs a build step for a three-file app. Cost: the page has to be served over
  http, because browsers block module scripts opened from `file://`.
- **ESM scoped to `app/` by a nested `package.json`.** Setting `"type": "module"`
  in the root `package.json` was rejected because it would break `src/index.js`,
  which uses `require`.
- **Function modules with a thin controller, not classes with an observer.** The
  observer version was rejected because the app has no long-lived state to
  observe, so the event system would be pure overhead. Merging the view and
  controller was rejected because it is not the MVC split that was asked for.
- **Behavior stays identical.** On-page messages were rejected for this change
  to keep it a pure refactor that can be checked against the old output.
- **The view injects the document and swallows the DOM event.** The view
  receives the document as a parameter and calls `preventDefault()` itself, so
  the controller never sees DOM objects and can be tested with a plain-object
  fake.
