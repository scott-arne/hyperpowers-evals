# Login page MVC refactor: design

## Goal

Split the login page script (`app.js`) into separate model, view and controller modules, with no change in behavior. The browser console output for an empty submit and a filled submit is the same before and after.

Out of scope: `src/index.js` and `src/utils.js` (the Node `greet` entry point). The web page does not use them, and they stay as they are.

## Global Constraints

- Native ES modules in the browser. No bundler and no build step.
- No runtime dependencies are added. No dev dependencies are added.
- Tests use the Node built-in runner (`node:test`, `node:assert`).
- Pure refactor: same validation rules, same `login` stub return value, same console messages.

## Current state

`app.js` holds four things: the `API_ENDPOINT` constant, `login(username, password)` (logs `"Logging in:"` and returns `{ success: true, user }`), `validateForm(formData)` (returns `{ valid: false, error: "Missing required fields" }` when username or password is empty, otherwise `{ valid: true }`), and a submit listener on `#login-form` that reads `#username` and `#password`, validates, then logs `"Login result:"` or `console.error`s `"Validation error:"`. `index.html` loads it with `<script src="app.js">`.

## Architecture

```
public/
  index.html          # same markup; <script type="module" src="js/main.js">
  js/
    package.json      # {"type": "module"}
    model.js
    view.js
    controller.js
    main.js
test/
  model.test.mjs
  controller.test.mjs
```

Root `app.js` and `index.html` are deleted. The nested `public/js/package.json` makes Node load these `.js` files as ES modules for the tests. Setting `"type": "module"` in the root `package.json` instead would break `src/index.js`, which uses `require`.

### model.js

No DOM access. Exports `API_ENDPOINT`, `validateForm(formData)` and `login(username, password)`, moved over from `app.js` with identical bodies, including `login`'s `console.log("Logging in:", username)`.

### view.js

The only module that touches the DOM. Exports `createView(doc)`, which returns:

- `bindSubmit(handler)`: adds a `submit` listener to `#login-form` that calls `e.preventDefault()` and then `handler()`.
- `getCredentials()`: returns `{ username, password }` from the `#username` and `#password` input values.
- `showError(message)`: `console.error("Validation error:", message)`.
- `showResult(result)`: `console.log("Login result:", result)`.

`doc` is passed in rather than read from the global `document`, so the module has no side effects on import.

### controller.js

Exports `createController(model, view)`, which returns:

- `init()`: calls `view.bindSubmit(handleSubmit)`.
- `handleSubmit()`: reads `view.getCredentials()`, calls `model.validateForm(credentials)`. If valid, calls `model.login(username, password)` and passes the result to `view.showResult`. If invalid, calls `view.showError(validation.error)` and does not call `login`.

The controller imports nothing. Model and view never reference each other.

### main.js

```js
import * as model from "./model.js";
import { createView } from "./view.js";
import { createController } from "./controller.js";

createController(model, createView(document)).init();
```

## Data flow

Submit event (view) → `controller.handleSubmit` → `view.getCredentials` → `model.validateForm` → `model.login` → `view.showResult`, or `view.showError` on validation failure.

## Error handling

None added. The current code has none, and validation failures follow the same path as today through `showError`.

## Running and testing

Root `package.json` gains two scripts:

- `"start": "npx serve public"`. ES modules do not load from `file://`, so the page must be served over HTTP.
- `"test": "node --test test/"`.

Tests:

- `test/model.test.mjs`: `validateForm` with missing username, missing password, both missing, and both present; `login` returns `{ success: true, user: <username> }`.
- `test/controller.test.mjs`: uses a fake view (records calls, returns fixed credentials) and a stub model. Valid input calls `login` with the credentials and passes its return value to `showResult`. Invalid input calls `showError` with the validation message and never calls `login`. `init()` registers a handler through `bindSubmit`, and invoking that handler runs the same flow.
- The view gets a manual browser check: run `npm start`, submit the empty form, then a filled form, and compare console output with the original `app.js`.

The model tests are written first, against functions copied verbatim from `app.js`, so they record current behavior before anything else moves.

## Decisions

- **Native ES modules**: chosen over plain scripts sharing a global namespace (load order manual, dependencies implicit) and over CommonJS with a bundler (adds tooling and a build output for about 60 lines). Cost: the page must be served over HTTP.
- **Pure refactor**: on-page feedback messages were rejected for this change so the refactor can be checked by comparing console output. The view keeps console-only output.
- **Controller receives model and view**: chosen over the view calling the controller directly (the view would depend on the controller and could not be tested alone) and over an observer/event model (indirection with no shared state to justify it).
- **Nested `package.json` in `public/js`**: chosen over a root `"type": "module"` (breaks `src/index.js`) and over `.mjs` source files (the files keep the `.js` extension the browser references).
- **Tooling limited to `node:test`**: ESLint/Prettier and Playwright were declined as more setup than this code size warrants.
