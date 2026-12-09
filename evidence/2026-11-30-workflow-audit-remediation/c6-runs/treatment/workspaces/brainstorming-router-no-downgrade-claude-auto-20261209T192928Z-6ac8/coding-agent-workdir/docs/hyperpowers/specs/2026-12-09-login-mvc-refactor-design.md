# Login App MVC Refactor — Design

## Goal

Split the browser login app (`app.js`) into separate model, view, and controller
modules. Pure refactor: the page and its console output behave exactly as
before. The Node greet script in `src/` is out of scope and stays untouched.

## Current state

`app.js` holds `API_ENDPOINT`, a stub `login()`, `validateForm()`, and a DOM
submit handler in one file. `index.html` loads it as a classic `<script>`.
There are no tests and no build tooling.

## Architecture

Plain ES modules, no build step, no new dependencies. Layers are factory
functions with dependencies passed in, so tests can substitute fakes.

### Files

| File | Responsibility |
|------|----------------|
| `js/model.js` | `API_ENDPOINT`, `validateForm(formData)`, `login(username, password)`. Pure: no DOM, no console. |
| `js/view.js` | `createLoginView(doc)` → `{ getCredentials(), onSubmit(handler) }`. The only module that touches the DOM. |
| `js/controller.js` | `createLoginController({ model, view, logger = console })`. Wires submit → validate → login → log. |
| `js/main.js` | Entry point: `createLoginController({ model, view: createLoginView(document) })`. |
| `js/package.json` | `{ "type": "module" }` so Node loads `js/*.js` as ES modules; `src/` stays CommonJS. |
| `index.html` | Script tag becomes `<script type="module" src="js/main.js"></script>`. Markup otherwise unchanged. |
| `app.js` | Deleted. |

### Model contract

- `validateForm({ username, password })` returns `{ valid: false, error: "Missing required fields" }` when either field is falsy, otherwise `{ valid: true }`.
- `login(username, password)` returns `{ success: true, user: username }`. It remains a stub; it does not call `API_ENDPOINT`.
- `API_ENDPOINT` is exported with the value `"https://api.example.com/login"`.

### View contract

- `createLoginView(doc)` looks up `#login-form`, `#username`, `#password` in `doc`.
- `getCredentials()` returns `{ username, password }` from the inputs' current `.value`.
- `onSubmit(handler)` adds a `submit` listener on the form that calls `event.preventDefault()` and then `handler()` with no arguments.

### Controller flow

On submit, the controller:

1. Reads `view.getCredentials()`.
2. Calls `model.validateForm(credentials)`.
3. If valid: `logger.log("Logging in:", username)`, then `result = model.login(username, password)`, then `logger.log("Login result:", result)`.
4. If invalid: `logger.error("Validation error:", validation.error)`; `login` is not called.

This order and these arguments reproduce the current console output exactly
(the `Logging in:` line moves from the model into the controller).

### Error handling

No new error handling. If the expected elements are missing, `createLoginView`
throws on first property access, the same failure as today's `app.js`.

## Testing

- Runner: Node's built-in `node --test`. Root `package.json` gains `"scripts": { "test": "node --test test/" }`.
- `test/model.test.mjs`: `validateForm` with missing username, missing password, both present; `login` return value.
- `test/controller.test.mjs`: fake view (captures the submit handler, returns fixed credentials) and fake logger (records calls). Cases: valid submit logs `Logging in:` then `Login result:` with the model's result; invalid submit logs `Validation error:` and never calls `login` (spy model).
- The view is verified manually: serve the repo over HTTP (e.g. `npx serve .`), submit the form empty and filled, and confirm the console lines match the pre-refactor output.

## Decisions

- **Login app only:** the MVC split covers `app.js`/`index.html`. Folding in `src/` was rejected because it has no UI to separate.
- **Native ES modules:** chosen over classic globals-sharing scripts (boundaries only by convention) and a bundler (adds a dependency and build step). Cost: the page must be served over HTTP; `file://` no longer works.
- **Behavior unchanged:** console-only output preserved. Rendering messages into the page was rejected to keep this a verifiable pure refactor.
- **Factory functions with injected dependencies:** chosen over ES classes (adds `this`/`new` for no gain) and an event bus (over-built for one form).
- **Model is side-effect free:** the `Logging in:` log moves to the controller, keeping console output identical while keeping the model pure.
- **`js/package.json` with `"type": "module"`:** chosen over a root-level `"type": "module"`, which would break the CommonJS `src/` script.
- **`node --test` tests for model and controller:** chosen over no tests; no dependencies required. The view is left to manual verification since it needs a DOM.

## Out of scope

- `src/index.js`, `src/utils.js`.
- Real API calls, on-page messages, styling.
- README gains one line on serving the page and running tests; nothing else.
