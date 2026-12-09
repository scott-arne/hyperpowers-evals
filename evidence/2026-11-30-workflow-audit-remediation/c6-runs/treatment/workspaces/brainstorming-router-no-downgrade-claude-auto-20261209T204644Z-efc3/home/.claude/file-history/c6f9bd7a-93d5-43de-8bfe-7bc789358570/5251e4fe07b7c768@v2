# MVC Refactor of the Login Webapp — Design

## Goal

Split the single-file login webapp (`app.js`) into separate model, view, and
controller modules with no change in user-visible behavior, and add unit tests
that prove it.

## Current State

- `index.html` loads `app.js` with a classic `<script>` tag. No build step.
- `app.js` mixes three concerns: `login()` and `validateForm()` (logic), and a
  `submit` listener that reads DOM fields and logs results to the console.
- `src/index.js` and `src/utils.js` are an unrelated Node "hello world"
  (CommonJS, `require`). They are out of scope and stay untouched.
- No tests exist.

## Global Constraints

- Pure refactor: console output, its text, and its order are identical to today
  for every input.
- No new runtime or dev dependencies. Tests use Node's built-in `node:test` and
  `node:assert`.
- `src/` and its CommonJS module format keep working (`node src/index.js` still
  prints `Hello, world!`).

## Architecture

`app.js` is deleted. A new `app/` directory holds:

| File | Responsibility | Depends on |
|---|---|---|
| `app/package.json` | `{"type": "module"}` so Node treats `app/*.js` as ESM | — |
| `app/model.js` | `API_ENDPOINT`, `validateForm(formData)`, `login(username, password)` | nothing |
| `app/view.js` | `createLoginView(doc = document)` — all DOM and console access | DOM |
| `app/controller.js` | `createLoginController({ model, view })` — wires view events to model | model + view interfaces |
| `app/main.js` | Entry point: `createLoginController({ model, view: createLoginView() })` | all three |

`index.html` changes its script tag to
`<script type="module" src="app/main.js"></script>`.

### Model (`app/model.js`)

Named exports, no side effects, no DOM, no console:

- `API_ENDPOINT` — `"https://api.example.com/login"` (unchanged).
- `validateForm({ username, password })` — returns
  `{ valid: false, error: "Missing required fields" }` if either is falsy,
  otherwise `{ valid: true }`. Unchanged.
- `login(username, password)` — stub returning `{ success: true, user: username }`.
  The `console.log("Logging in:", username)` it used to contain moves to the view.

### View (`app/view.js`)

`createLoginView(doc = document)` looks up `#login-form`, `#username`, and
`#password` via `doc.getElementById` once at creation, and returns:

- `getCredentials()` → `{ username, password }` from the inputs' `.value`.
- `onSubmit(handler)` — adds a `submit` listener on the form that calls
  `event.preventDefault()` then `handler()`.
- `showLoggingIn(username)` → `console.log("Logging in:", username)`.
- `showLoginResult(result)` → `console.log("Login result:", result)`.
- `showValidationError(error)` → `console.error("Validation error:", error)`.

The default parameter means `document` is only touched when no `doc` is passed,
so tests can import the module in Node.

### Controller (`app/controller.js`)

`createLoginController({ model, view })` calls `view.onSubmit(handleSubmit)`.
`handleSubmit`:

1. `const { username, password } = view.getCredentials()`
2. `const validation = model.validateForm({ username, password })`
3. If valid: `view.showLoggingIn(username)`, then
   `view.showLoginResult(model.login(username, password))`.
4. Else: `view.showValidationError(validation.error)`.

The controller touches neither the DOM nor the console. It returns
`{ handleSubmit }` so tests can trigger it directly.

### Data Flow

form submit → view (`preventDefault`) → controller `handleSubmit` → view
`getCredentials` → model `validateForm` → model `login` or nothing → view
`show*` → console.

Console output order for a valid submit stays `Logging in: <user>`, then
`Login result: {...}`, the same as today.

## Error Handling

The only error path is validation failure, which surfaces as before through
`console.error`. If a required element is missing from the page, the view
throws on `onSubmit` the same way `app.js` threw on `addEventListener` today.
No new handling is added.

## Testing

- `package.json` gains `"scripts": { "test": "node --test test/" }`.
- `test/model.test.js` — `validateForm` with missing username, missing password,
  both present; `login` returns `{ success: true, user }`; `API_ENDPOINT` value.
- `test/controller.test.js` — real model plus a fake view that records calls.
  Valid credentials produce `showLoggingIn` then `showLoginResult` with the login
  result. Missing fields produce exactly one `showValidationError("Missing required
  fields")` and no login calls.
- `test/view.test.js` — a minimal fake `doc` whose `getElementById` returns
  stub elements. Checks that `getCredentials` reads `.value`, and that the
  `onSubmit` listener calls `preventDefault` and then the handler. The `show*`
  methods are checked by temporarily replacing `console.log` and `console.error`.
- Test files are ESM with `.js` extensions. `test/package.json` contains
  `{"type": "module"}`, matching `app/`.
- Manual check: serve the repo root over http (e.g. `npx serve .`), submit the
  form empty and filled in, and confirm the console output matches the previous
  behavior.

## Documentation

`README.md` gains a short section: run the webapp with any static server
(ES modules don't load from `file://`), and run tests with `npm test`.

## Decisions

- **Native ES modules, no bundler.** Chosen over classic multi-script globals
  (module boundaries would be convention only) and over a bundler (adds a
  dependency and build step to a ~30-line app). Cost: the page must be served
  over http.
- **Pure refactor, no on-page messages.** Chosen over adding visible UI
  feedback, so behavior stays verifiable as unchanged. The view owns all output,
  so on-page messages later are a one-file change.
- **Nested `package.json` files with `"type": "module"` in `app/` and `test/`.**
  Chosen over setting `"type": "module"` at the root, which would break
  `src/index.js`'s `require`, and over `.mjs` extensions, which some static
  servers serve with the wrong MIME type.
- **Directory named `app/`.** `src/` is already taken by the unrelated Node
  script, which stays untouched.
- **View exposes callbacks (`onSubmit`); the controller never touches the DOM.**
  Chosen over a controller that binds DOM events itself, so the controller
  is testable in Node with a fake view.
- **Factory functions, not classes.** Matches the existing plain-function style.
- **The `"Logging in:"` log moves from model to view (`showLoggingIn`).** Keeps
  the model free of side effects while preserving output text and order.
- **Unit tests with `node:test`, no jsdom.** Zero dependencies. The view is
  thin enough that a hand-rolled fake `document` covers it.
