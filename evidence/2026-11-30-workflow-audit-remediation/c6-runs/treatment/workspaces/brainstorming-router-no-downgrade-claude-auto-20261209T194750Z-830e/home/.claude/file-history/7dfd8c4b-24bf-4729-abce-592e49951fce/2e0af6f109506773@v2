# Login Webapp MVC Refactor — Design

## Goal

Split the browser login page (`app.js` + `index.html`) into separate model,
view and controller modules without changing what the page does. Add unit
tests for the model and controller.

## Scope

In scope: `app.js`, `index.html`, a new `login/` directory, the root
`package.json` (test script only), and a one-line README note.

Out of scope: `src/index.js` and `src/utils.js` (the Node greet script). They
stay CommonJS and untouched. No new user-visible features: messages are not
rendered on the page.

## Current State

`app.js` holds everything: the `API_ENDPOINT` constant, `validateForm`, a
stubbed `login`, and a submit listener that reads the DOM, validates, calls
`login`, and logs to the console. `index.html` loads it with a classic
`<script src="app.js">`.

## Architecture

| File | Role |
|---|---|
| `login/model.js` | Exports `API_ENDPOINT`, `validateForm({ username, password })`, `login(username, password)`. Bodies moved from `app.js` unchanged, including `login`'s `console.log("Logging in:", username)`. No DOM access. |
| `login/view.js` | Exports `createLoginView(doc)`. Returns `{ getCredentials(), onSubmit(handler) }`. `getCredentials()` returns `{ username, password }` read from `#username` and `#password`. `onSubmit(handler)` adds a `submit` listener on `#login-form` that calls `preventDefault()` and then `handler()`. The only module that touches the DOM. |
| `login/controller.js` | Exports `createLoginController({ model, view, logger = console })`. Registers a submit handler with `view.onSubmit`. On submit: read credentials from the view, call `model.validateForm`; if valid, call `model.login` and `logger.log("Login result:", result)`; otherwise `logger.error("Validation error:", validation.error)`. |
| `login/package.json` | `{ "type": "module" }` so Node loads `login/**/*.js` as ES modules while the root stays CommonJS. |
| `app.js` | Bootstrap only: imports the three modules and calls `createLoginController({ model, view: createLoginView(document) })`. |
| `index.html` | Script tag becomes `<script type="module" src="app.js"></script>`. Nothing else changes. |
| `login/test/model.test.js`, `login/test/controller.test.js` | `node:test` + `node:assert/strict` unit tests. |
| `package.json` | Adds `"scripts": { "test": "node --test login/test/" }`. |
| `README.md` | Adds that the page must be served over HTTP, e.g. `npx serve .`. |

The model is imported as a namespace (`import * as model from "./login/model.js"`)
and passed to the controller. That way the tests can hand the controller a fake model.

### Data flow

User submits form → view's listener calls `preventDefault()` → controller
handler → `view.getCredentials()` → `model.validateForm` → either
`model.login` + `logger.log("Login result:", …)` or
`logger.error("Validation error:", …)`.

## Behavior

Console output for each case must match today's exactly:

- Empty or partial form: `console.error("Validation error:", "Missing required fields")`.
- Filled form: `console.log("Logging in:", username)` then
  `console.log("Login result:", { success: true, user: username })`.
- The page never navigates on submit.

The one operational change is that ES modules don't load over `file://`, so
the page has to be served over HTTP.

## Error Handling

The same as today: validation failures are logged with `logger.error`.
The login stub cannot fail. If `#login-form` is missing, `onSubmit`
throws when called, just as today's `getElementById(...).addEventListener`
does. No new handling is added.

## Testing

- **Model (`model.test.js`):** `validateForm` returns
  `{ valid: false, error: "Missing required fields" }` for missing username,
  missing password, and both missing. It returns `{ valid: true }` when both
  are present. `login("alice", "pw")` returns `{ success: true, user: "alice" }`.
- **Controller (`controller.test.js`):** uses a fake view (captures the
  handler passed to `onSubmit`, returns canned credentials from
  `getCredentials`) and a fake logger that records calls. Cases:
  - Valid credentials → model `login` called with them, and
    `logger.log("Login result:", result)` recorded. No error calls.
  - Invalid credentials → `logger.error("Validation error:", "Missing required fields")`.
    `login` not called. Uses a stub model that records calls.
  - Wiring → the controller registers exactly one submit handler.
- **View:** not unit-tested (Node has no DOM). Checked manually instead: serve
  the page, submit it empty and then filled in, confirm that the console output
  matches the Behavior section and that the page doesn't reload.
- `npm test` must pass.

Assumption: the local Node version supports `node --test <dir>` and ES
modules via a nested `package.json` (Node ≥ 20). Validate via `node --version`
before implementing.

## Decisions

- **Scope is the login webapp only.** The greet script was not folded in,
  because it has no model/view/controller concerns and moving it would only add churn.
- **Native ES modules, no build step.** Chosen over global-namespace classic
  scripts (implicit dependencies, hard to import in Node tests) and over a
  bundler (adds tooling and dependencies). Cost: the page must be served over HTTP.
- **Constructor injection between layers.** `createLoginController({ model, view, logger })`
  was chosen over an observable model with view subscriptions. Events would be
  extra machinery for a single form that renders nothing.
- **Pure refactor, identical behavior.** Showing messages on the page was
  rejected for now so the refactor stays verifiable. It can follow as its own task.
- **Bootstrap stays in `app.js`.** A new `login/main.js` entry was rejected so
  that `index.html` only needs one attribute changed.
- **Nested `login/package.json` with `"type": "module"`.** Chosen over `.mjs`
  extensions (MIME handling varies across static servers) and over a root
  `"type": "module"` (would break the CommonJS `src/`).
- **Injectable logger.** Chosen over monkey-patching `console` in tests.
- **Unit tests use `node:test`.** No dependencies. The view is checked
  manually, not with jsdom, which would add a dependency for three lines of DOM code.
