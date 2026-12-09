# Login Webapp MVC Refactor — Design

## Goal

Split the login webapp (`index.html` + `app.js`) into separate model, view, and
controller modules with explicit boundaries, without changing user-visible or
console-visible behaviour, and add unit tests for the model and controller.

## Scope

- In scope: `app.js`, `index.html`, `package.json` (test script), new `app/`
  and `test/` directories.
- Out of scope: `src/index.js` and `src/utils.js` (the Node greeting script).
  They remain CommonJS and unchanged.

## Global Constraints

- No build step and no runtime or dev dependencies. Browser loads native ES
  modules.
- Tests use Node's built-in runner (`node --test`).
- The page must be served over HTTP (e.g. `npx serve .`); `file://` blocks
  module imports.

## Architecture

```
index.html ── <script type="module" src="app/main.js">
app/
  package.json   { "type": "module" }
  model.js       validateForm(), login(), API_ENDPOINT
  view.js        createLoginView(doc)
  controller.js  createLoginController({ model, view })
  main.js        composition root
test/
  model.test.mjs
  controller.test.mjs
```

The root `app.js` is deleted.

### `app/model.js`

Pure logic; no DOM access.

- `export const API_ENDPOINT = "https://api.example.com/login";`
- `export function validateForm({ username, password })` → `{ valid: true }`
  or `{ valid: false, error: "Missing required fields" }` when either field is
  falsy (including empty string).
- `export function login(username, password)` → logs
  `"Logging in:", username` via `console.log`, returns
  `{ success: true, user: username }`. Remains a stub.

### `app/view.js`

The only module that touches the DOM.

`export function createLoginView(doc)` looks up `#login-form`, `#username`,
`#password`. If `#login-form` is missing it throws
`Error("Login form element #login-form not found")`. Returns:

- `onSubmit(handler)` — adds a `submit` listener that calls
  `event.preventDefault()` and then `handler()`.
- `getCredentials()` → `{ username, password }` read from the input values.
- `showResult(result)` — `console.log("Login result:", result)`.
- `showError(message)` — `console.error("Validation error:", message)`.

### `app/controller.js`

`export function createLoginController({ model, view })` calls
`view.onSubmit(handleSubmit)` where `handleSubmit`:

1. `const { username, password } = view.getCredentials();`
2. `const validation = model.validateForm({ username, password });`
3. If valid: `view.showResult(model.login(username, password))`.
4. Otherwise: `view.showError(validation.error)`; `login` is not called.

It returns `{ handleSubmit }` so tests can invoke it directly. The controller
never references `document` or `console`.

### `app/main.js`

```js
import * as model from "./model.js";
import { createLoginView } from "./view.js";
import { createLoginController } from "./controller.js";

createLoginController({ model, view: createLoginView(document) });
```

### `app/package.json`

`{ "type": "module" }` — makes Node treat `app/*.js` as ESM so tests can
import them, while the root package (and `src/`) stays CommonJS. Browsers
ignore it.

## Data Flow

submit event → view (`preventDefault`) → controller `handleSubmit` →
`view.getCredentials` → `model.validateForm` → (`model.login` →
`view.showResult`) | `view.showError`.

## Error Handling

- Validation failures go to `view.showError`, as today.
- The `login` stub cannot fail; no new handling is added.
- A missing `#login-form` throws a descriptive error from `createLoginView`
  instead of the current `TypeError` on `null`.

## Testing

Root `package.json` gains `"scripts": { "test": "node --test" }`. Test files use
`.mjs` so they are ESM regardless of the root package type.

- `test/model.test.mjs`
  - `validateForm`: both fields present → valid; missing username; missing
    password; empty strings → invalid with `"Missing required fields"`.
  - `login`: returns `{ success: true, user: <username> }`.
- `test/controller.test.mjs` — fake view that captures the submit handler,
  returns fixed credentials, and records `showResult`/`showError` calls; spy
  model wrapping the real `validateForm` and recording `login` calls.
  - Valid credentials → `showResult` called once with the login result,
    `showError` not called.
  - Invalid credentials → `showError("Missing required fields")`, `login`
    never called.
  - `onSubmit` is called once during construction.
- View: no unit tests (would need jsdom). Manual check: `npx serve .`, open the
  page, submit empty and filled forms, confirm the console shows
  `Validation error: Missing required fields` and
  `Logging in: <name>` / `Login result: {...}` respectively.

## Decisions

- **Login webapp only.** The Node greeting script in `src/` is unrelated to the
  UI and is left untouched; folding it in would force a shared module-format
  decision for no benefit.
- **Native ES modules, no bundler.** Explicit `import`/`export` boundaries with
  no tooling. Rejected multiple classic scripts (implicit globals, order
  coupling) and a bundler (new build step). Cost: page must be served over HTTP.
- **Factory functions with dependency injection.** Smallest structure that gives
  testable boundaries. Rejected ES classes (ceremony without added capability)
  and an observable model (state store and events for a stateless form).
- **Scoped `app/package.json` with `"type": "module"`.** Lets Node tests import
  the browser modules without converting `src/` to ESM. Rejected setting
  `"type": "module"` at the root (breaks `src/index.js`'s `require`) and `.mjs`
  extensions for app files (unusual for browser code).
- **Preserve console-only output.** This is a pure refactor; on-page error
  display is a separate feature.
- **Node built-in test runner.** Zero dependencies. Rejected Vitest/Jest (extra
  dependency and config); view stays manually verified.
