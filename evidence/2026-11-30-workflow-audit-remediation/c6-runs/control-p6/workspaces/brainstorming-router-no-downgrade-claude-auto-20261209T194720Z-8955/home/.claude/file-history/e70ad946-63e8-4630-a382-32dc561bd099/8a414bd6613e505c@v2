# MVC Refactor of the Login Webapp — Design

## Goal

Split `app.js` (model logic, DOM access and event wiring in one file) into
separate model, view and controller modules, without changing what the user
sees, and add tests that the separation makes possible.

## Scope

- In scope: `app.js`, `index.html`, `package.json`, `README.md`, new `js/` and
  `test/` directories.
- Out of scope: `src/index.js` and `src/utils.js` (an unrelated CommonJS Node
  example). They must keep working unchanged.

## Global Constraints

- Native ES modules, no bundler, no new dependencies.
- Tests use Node's built-in `node:test` and `node:assert`.
- User-visible behavior is unchanged: same validation rule and message, same
  console output, same stub login result.

## Architecture

| File | Responsibility | Depends on |
|------|----------------|------------|
| `js/model.js` | Data and business rules: `API_ENDPOINT`, `validateCredentials`, `login`. No DOM access. | nothing |
| `js/view.js` | All DOM access: reading inputs, listening for submit, presenting results. | a `document`-like object passed in |
| `js/controller.js` | Handles the submit flow by coordinating model and view. | model and view passed in |
| `js/main.js` | Entry point: builds the real view from `document` and starts the controller. | all three |

### Interfaces

`js/model.js`
- `export const API_ENDPOINT = "https://api.example.com/login"`
- `export function validateCredentials({ username, password })` returns
  `{ valid: true }` or `{ valid: false, error: "Missing required fields" }`.
  Either field being falsy counts as missing.
- `export function login(username, password)` logs `"Logging in:", username`
  and returns `{ success: true, user: username }` (stub, as today).

`js/view.js`
- `export function createLoginView(doc)` returns:
  - `getCredentials()` returns `{ username, password }` from `#username` and
    `#password`.
  - `onSubmit(handler)` attaches a submit listener to `#login-form`, calls
    `preventDefault()`, then calls `handler()`.
  - `showResult(result)` calls `console.log("Login result:", result)`.
  - `showError(message)` calls `console.error("Validation error:", message)`.

`js/controller.js`
- `export function createLoginController({ model, view })` registers a handler
  via `view.onSubmit` that reads the credentials, validates them, and either
  calls `model.login` then `view.showResult`, or calls `view.showError` with
  the validation error. Returns `{ handleSubmit }` so tests can trigger the flow
  directly.

`js/main.js`
- Imports the three modules and calls
  `createLoginController({ model, view: createLoginView(document) })`.

### Data flow

submit event → view (`preventDefault`) → controller `handleSubmit` →
`view.getCredentials()` → `model.validateCredentials` →
valid: `model.login` → `view.showResult` / invalid: `view.showError`.

### Module type

Node decides the module type of `.js` files from the nearest `package.json`.
Setting `"type": "module"` at the root would break the CommonJS `src/`. So
`js/package.json` and `test/package.json` each contain `{"type": "module"}`,
and the root `package.json` stays CommonJS. Browsers ignore these files.

### HTML

`index.html` replaces `<script src="app.js">` with
`<script type="module" src="js/main.js"></script>`. `app.js` is deleted.

## Error handling

The only error path is validation failure, which goes to `view.showError`.
The stub `login` cannot fail, and the design doesn't invent failure handling
for it.

## Testing

- `test/model.test.js`: `validateCredentials` with missing username, missing
  password, both missing, and both present; `login` return value.
- `test/controller.test.js`: a fake view that records calls and exposes the
  registered submit handler. Valid credentials lead to `showResult` with the
  login result and no `showError`. Missing fields lead to `showError` with
  `"Missing required fields"` and no `showResult`.
- `package.json` gets `"scripts": { "test": "node --test" }`.
- Manual check: serve the directory and submit the form in a browser.
- `node src/index.js` still prints `Hello, world!`.

## Documentation

`README.md` gets a short section on running the app (`python3 -m http.server`
or `npx serve .`, because ES modules don't load over `file://`) and running
the tests (`npm test`).

## Decisions

- **Native ES modules:** chosen over several plain `<script>` tags (implicit
  globals, order-sensitive, not importable in Node) and over a bundler (adds a
  dependency and a build step to a project with neither).
- **Nested `package.json` files for module type:** chosen over a root
  `"type": "module"`, which would break the unrelated CommonJS `src/` code, and
  over `.mjs` extensions, which depend on servers sending the right MIME type.
- **The view keeps console output:** chosen over rendering messages into the
  page, to keep behavior identical. On-page messages would be a separate change.
- **Dependencies passed in (view gets `doc`, controller gets `model` and `view`):**
  chosen over modules importing each other directly, so the controller can be
  tested with a fake view and no DOM.
