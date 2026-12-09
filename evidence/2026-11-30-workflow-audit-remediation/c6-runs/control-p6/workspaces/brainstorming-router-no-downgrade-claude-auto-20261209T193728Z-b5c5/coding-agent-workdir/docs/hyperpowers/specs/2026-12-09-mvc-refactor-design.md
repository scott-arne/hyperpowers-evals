# Login Webapp MVC Refactor: Design

## Goal

Split the browser login webapp (currently all in root `app.js`) into separate
model, view and controller modules, with no change in behavior, and add unit
tests that prove behavior is preserved.

## Scope

- In scope: root `app.js` and `index.html`, root `package.json` (test script).
- Out of scope: `src/index.js` and `src/utils.js` (Node CommonJS greeting,
  unrelated to the webapp). They must keep working with `node src/index.js`.

## Global Constraints

- Native ES modules, no bundler, no runtime or dev dependencies.
- Tests use Node's built-in runner (`node --test`) and run without a browser or
  DOM library.
- Behavior is preserved exactly: same validation rule, same error message
  (`"Missing required fields"`), same login stub return value
  (`{ success: true, user: username }`), same console output
  (`"Logging in:"`, `"Login result:"`, `"Validation error:"`).

## Architecture

```
web/
  package.json                     { "type": "module" }
  index.html                       moved from root; loads js/main.js as a module
  js/
    models/authModel.js
    views/loginView.js
    controllers/loginController.js
    main.js
  test/
    authModel.test.js
    loginController.test.js
```

Root `app.js` and root `index.html` are deleted. Root `package.json` gains
`"scripts": { "test": "node --test web/test/" }`; its `main` and module type
are unchanged.

`web/package.json` exists only to mark `web/` as ESM so Node can import the
real source files from the tests while `src/` stays CommonJS.

The page is served over HTTP (for example `npx serve web`), because browsers
do not load ES modules from `file://`. The README gets a short note about this
and about `npm test`.

## Components

### Model: `web/js/models/authModel.js`

Exports `API_ENDPOINT` and class `AuthModel`. No DOM or console-UI concerns
other than the existing log line in `login`.

- `validate({ username, password })` returns `{ valid: true }`, or
  `{ valid: false, error: "Missing required fields" }` when either field is
  falsy.
- `login(username, password)` logs `"Logging in:", username` and returns
  `{ success: true, user: username }` (stub; the comment noting it would POST to
  `API_ENDPOINT` stays).

### View: `web/js/views/loginView.js`

Exports class `LoginView`, constructed with a `document`-like root. It is the
only module that touches the DOM.

- `getCredentials()` returns `{ username, password }` from `#username` and
  `#password`.
- `bindSubmit(handler)` attaches a submit listener to `#login-form` that calls
  `event.preventDefault()` and then `handler()`.
- `showResult(result)` logs `"Login result:", result`.
- `showError(message)` logs `console.error("Validation error:", message)`.

### Controller: `web/js/controllers/loginController.js`

Exports class `LoginController`, constructed with `(model, view)`. The
constructor calls `view.bindSubmit(() => this.handleSubmit())`.

`handleSubmit()`:
1. `const { username, password } = view.getCredentials()`
2. `const v = model.validate({ username, password })`
3. If `v.valid`: `view.showResult(model.login(username, password))`
4. Otherwise: `view.showError(v.error)` and do not call `login`.

### Entry: `web/js/main.js`

`new LoginController(new AuthModel(), new LoginView(document));`

## Data Flow

Submit event → view (preventDefault) → controller.handleSubmit → view
credentials → model.validate → model.login → view.showResult, or
view.showError on validation failure.

## Error Handling

Unchanged from today: validation failure is the only error path and is reported
through `view.showError`. The login stub cannot fail.

## Testing

- `authModel.test.js`: missing username, missing password, both present, and
  the `login` return value.
- `loginController.test.js`: uses a fake view (records calls, captures the
  bound submit handler) and a real or fake model. Covers: constructor binds a
  submit handler; invalid input calls `showError("Missing required fields")`
  and does not call `login`; valid input calls `login` with the credentials and
  passes its result to `showResult`.
- The view is thin DOM glue and is checked manually in the browser (submit
  with empty and filled fields, compare console output with the pre-refactor
  app).
- `node src/index.js` still prints `Hello, world!`.

## Decisions

- **Login webapp only.** Chosen: refactor `app.js`/`index.html` only. Rejected:
  folding in or restructuring `src/`, because it is unrelated Node code with
  nothing to separate.
- **Native ES modules.** Chosen: `import`/`export` with
  `<script type="module">`. Rejected: multiple plain scripts (implicit global
  dependencies) and a bundler (new tooling for a dependency-free project).
  Cost: the page needs a local static server.
- **Webapp moves to `web/` with its own `package.json`.** Chosen: scope
  `"type": "module"` to `web/`. Rejected: root-level `"type": "module"`, which
  would break the CommonJS `src/index.js`; `.mjs` extensions, which are less
  conventional for browser files.
- **Classic MVC with constructor injection.** Chosen: controller receives model
  and view. Rejected: observer-style model (plumbing with no benefit for one
  form) and plain function modules (wiring spread across call sites).
- **Console output preserved.** Chosen: view methods keep logging to the
  console. Rejected: rendering messages in the page, which is a feature change
  outside a refactor.
- **Tests with `node:test`.** Chosen: built-in runner, fake view for controller
  tests. Rejected: no tests (behavior preservation unverified) and jsdom-based
  view tests (adds a dependency).
