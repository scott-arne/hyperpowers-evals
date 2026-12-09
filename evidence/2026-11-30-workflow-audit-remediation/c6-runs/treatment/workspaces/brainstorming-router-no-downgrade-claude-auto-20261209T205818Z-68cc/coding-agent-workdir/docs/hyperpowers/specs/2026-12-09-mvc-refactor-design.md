# MVC Refactor of the Login Webapp — Design

## Goal

Split the single-file login webapp (`app.js` + `index.html`) into separate
model, view, and controller modules, with unit tests for the model and
controller. User-visible behavior stays identical.

## Scope

- In scope: the browser login app (`app.js`, `index.html`).
- Out of scope: `src/index.js` and `src/utils.js` (an unrelated Node
  hello-world). They stay unchanged and stay CommonJS.

## Layout

```
web/
  index.html          # moved from root; loads <script type="module" src="main.js">
  package.json        # {"private": true, "type": "module", "scripts": {"test": "node --test"}}
  main.js             # wiring only
  model.js
  view.js
  controller.js
  test/model.test.js
  test/controller.test.js
```

The root `app.js` and `index.html` are deleted. The root `package.json` gains
`"scripts": {"test": "npm --prefix web test"}`; its `main` field is unchanged.
`README.md` gains a short section on running (`npx serve web`, then open the
printed URL) and testing (`npm test`).

## Components

**`model.js`** — data rules, no DOM, no UI output.
- `export const API_ENDPOINT = "https://api.example.com/login"`
- `export function validateForm({ username, password })` → `{ valid: true }`
  or `{ valid: false, error: "Missing required fields" }` when either field
  is falsy (same rule as today).
- `export function login(username, password)` → logs
  `console.log("Logging in:", username)` and returns
  `{ success: true, user: username }`. Stays a synchronous stub.

**`view.js`** — the only module that touches `document`, and the only one
that writes UI feedback to the console.
- `export function createView(doc)` returns:
  - `getCredentials()` → `{ username, password }` from `#username` / `#password` values.
  - `onSubmit(handler)` → adds a `submit` listener on `#login-form` that calls
    `e.preventDefault()` and then `handler()`.
  - `showResult(result)` → `console.log("Login result:", result)`.
  - `showError(error)` → `console.error("Validation error:", error)`.

**`controller.js`** — connects model and view; no DOM.
- `export function createController(model, view)` calls
  `view.onSubmit(handleSubmit)` and returns `{ handleSubmit }`.
- `handleSubmit()`: `const { username, password } = view.getCredentials()`;
  `const v = model.validateForm({ username, password })`; if `v.valid`, call
  `view.showResult(model.login(username, password))`; otherwise call
  `view.showError(v.error)`.

**`main.js`** — `createController(model, createView(document))`, where
`model` is `import * as model from "./model.js"`.

## Data flow

Form submit → view listener (`preventDefault`) → `controller.handleSubmit` →
`view.getCredentials` → `model.validateForm` → (valid) `model.login` →
`view.showResult`, or (invalid) `view.showError`.

## Behavior preservation

The console output, its order, and its messages match today's `app.js`
exactly. Today's console output, for reference:
- valid: `Logging in: <user>` then `Login result: {success: true, user: <user>}`
- invalid: `console.error` `Validation error: Missing required fields`

Nothing new is rendered on the page.

## Error handling

No new error handling. The `login()` stub cannot fail.

## Testing

Runner: Node's built-in `node:test` with `node:assert/strict`, no dependencies.

- `test/model.test.js`: `validateForm` returns valid for both fields present;
  invalid with `"Missing required fields"` for missing username, missing
  password, and both missing; `login` returns `{ success: true, user }`.
- `test/controller.test.js`: with a fake view (records calls, returns preset
  credentials, captures the `onSubmit` handler) and a spy model:
  - `createController` registers a handler through `view.onSubmit`.
  - valid credentials → `login` called with them, `showResult` gets its
    return value, `showError` not called.
  - invalid credentials → `showError("Missing required fields")`, `login`
    and `showResult` not called.
- View: no unit tests (no jsdom). Check it by hand: run `npx serve web`, open
  the page, submit with fields empty and with fields filled, and compare the
  console output against the Behavior preservation section.

Node v26 is installed, so `node --test` discovers `test/*.test.js` on its own.

## Decisions

- **Scope is the webapp only.** `src/` is left alone. Moving or deleting it was
  rejected: it is unrelated to the UI and doesn't map onto MVC.
- **Native ES modules, no build step.** Rejected classic scripts with shared
  globals (implicit dependencies, hard to test) and a bundler (tooling out of
  proportion to the app). Cost: the page must be served over HTTP, not opened
  from `file://`.
- **Webapp lives in `web/` with its own `package.json` (`"type": "module"`).**
  Rejected setting `"type": "module"` at the root: it would break the
  CommonJS `require` in `src/index.js`. Rejected `.mjs` extensions: they would
  be noisier in the browser imports.
- **Passive view, controller in the middle.** Rejected an observable model
  (an event system for a single form) and class-based components (more
  ceremony, same split).
- **Factory functions, not classes.** They are simpler to fake in tests.
- **Pure refactor, behavior identical.** Rejected rendering messages on the
  page during the refactor, so any regression is easy to spot.
- **Tests with `node:test`, no dependencies.** Rejected Vitest + jsdom (dev
  dependencies only to test a four-function view).
