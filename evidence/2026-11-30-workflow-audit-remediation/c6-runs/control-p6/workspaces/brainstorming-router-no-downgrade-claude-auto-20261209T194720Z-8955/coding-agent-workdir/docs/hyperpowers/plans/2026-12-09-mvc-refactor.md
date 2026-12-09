# MVC Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md`

**Goal:** Split `app.js` into ES-module model, view and controller files with Node tests, keeping user-visible behavior identical.

**Architecture:** `js/model.js` has the pure logic, `js/view.js` owns every DOM touch, and `js/controller.js` wires the two through dependencies passed in as arguments. `js/main.js` is the browser entry point. Nested `package.json` files mark `js/` and `test/` as ES modules so the CommonJS `src/` keeps working.

**Tech Stack:** Vanilla browser JavaScript (ES modules), Node built-in `node:test` / `node:assert/strict`.

## Global Constraints

- Native ES modules, no bundler, no new dependencies.
- Tests use Node's built-in `node:test` and `node:assert`.
- User-visible behavior is unchanged: same validation rule and message (`"Missing required fields"`), same console output (`"Logging in:"`, `"Login result:"`, `"Validation error:"`), same stub login result `{ success: true, user: username }`.
- Root `package.json` stays CommonJS (no `"type"` field). `src/` is not modified.
- **Merge-expected files:** `package.json`

## Review Focus

1. Whitespace-only username such as `"   "`: today it counts as present (it's truthy). The refactor must keep that, not quietly start trimming. Pinned in Task 1.
2. Submitting twice: each submit runs the full flow again, with no state left over from the last one. Pinned in Task 2.
3. Invalid submit: `model.login` must not be called at all, not just have its result ignored. Pinned in Task 2.
4. Opening `index.html` over `file://` fails silently because module scripts are blocked there. The README must say to serve the directory. Covered in Task 3 docs and its manual check.
5. Running `node src/index.js` after the change must still print `Hello, world!`. Verified in Task 3.

## Grounding

- Validation rule and message: `app.js:10-15`, `validateForm` (falsy check on both fields).
- Login stub and its log line: `app.js:4-8`, `login`.
- Submit flow and console output: `app.js:17-29`, the event listener.
- DOM ids: `index.html:9-12` (`login-form`, `username`, `password`).
- Module export style: none in ES modules. `src/utils.js:5` is CommonJS and must not be imitated in `js/`.
- Test shape: none, since the repo has no tests yet.
- Error handling: none beyond returning a validation result object (`app.js:12`).

---

### Task 1: Model module with tests

**Risk tier:** standard — sets up the module-type configuration and the test runner that the other tasks rely on

**Depends on:** none

**Files:**
- Create: `js/package.json`, containing exactly `{"type": "module"}`
- Create: `test/package.json`, containing exactly `{"type": "module"}`
- Create: `js/model.js`
- Create: `test/model.test.js`
- Modify: `package.json`, adding `"scripts": { "test": "node --test" }`

**Interfaces:**
- Produces:
  - `export const API_ENDPOINT = "https://api.example.com/login"`
  - `export function validateCredentials({ username, password })` returns `{ valid: true }` or `{ valid: false, error: "Missing required fields" }`
  - `export function login(username, password)` returns `{ success: true, user: username }` and calls `console.log("Logging in:", username)`

**Mirror:** `app.js:4-15`. Keep the logic and the strings exactly as they are; only the exports change.

- [ ] **Step 1: Write the failing tests** in `test/model.test.js` (import from `../js/model.js`, `node:test`, `node:assert/strict`):
  - `validateCredentials rejects missing username` gives `{ username: "", password: "pw" }` and expects `deepEqual` `{ valid: false, error: "Missing required fields" }`
  - `validateCredentials rejects missing password` gives `{ username: "alice", password: "" }` and expects the same result
  - `validateCredentials rejects both missing` gives `{}` and expects the same result
  - `validateCredentials accepts both present` gives `{ username: "alice", password: "pw" }` and expects `deepEqual` `{ valid: true }`
  - `validateCredentials treats whitespace username as present` gives `{ username: "   ", password: "pw" }` and expects `deepEqual` `{ valid: true }`
  - `login returns stub success` expects `login("alice", "pw")` to `deepEqual` `{ success: true, user: "alice" }`
  - `API_ENDPOINT is unchanged` expects it to equal `"https://api.example.com/login"`

- [ ] **Step 2: Create both nested `package.json` files and the root test script, then run `npm test`**
  Expected: FAIL, because `js/model.js` can't be found.

- [ ] **Step 3: Implement `js/model.js`** with the three exports above, moving the logic from `app.js:2-15`. Don't delete `app.js` yet; Task 3 does that.

- [ ] **Step 4: Run `npm test`**
  Expected: all 7 tests pass.

- [ ] **Step 5: Commit**
  ```bash
  git add js/package.json test/package.json js/model.js test/model.test.js package.json
  git commit -m "Add model module with tests"
  ```

### Task 2: View and controller modules with controller tests

**Risk tier:** standard — two new modules and the integration contract between them

**Depends on:** Task 1

**Files:**
- Create: `js/view.js`
- Create: `js/controller.js`
- Create: `test/controller.test.js`

**Interfaces:**
- Consumes: `validateCredentials`, `login` from `js/model.js` (passed in as `model`, never imported by the controller)
- Produces:
  - `export function createLoginView(doc)` returns `{ getCredentials, onSubmit, showResult, showError }`
    - `getCredentials()` returns `{ username, password }`, the `.value` of `doc.getElementById("username")` and `doc.getElementById("password")`
    - `onSubmit(handler)` adds a `"submit"` listener on `doc.getElementById("login-form")` that calls `e.preventDefault()` and then `handler()`
    - `showResult(result)` calls `console.log("Login result:", result)`
    - `showError(message)` calls `console.error("Validation error:", message)`
  - `export function createLoginController({ model, view })` registers `handleSubmit` via `view.onSubmit` and returns `{ handleSubmit }`
    - `handleSubmit()`: get the credentials from the view and call `model.validateCredentials`. If valid, call `view.showResult(model.login(username, password))`. If not, call `view.showError(validation.error)`.

**Mirror:** `app.js:17-29`. Same flow, split between the view (DOM) and the controller (decisions).

- [ ] **Step 1: Write the failing tests** in `test/controller.test.js`. Use a fake view built in the test: `getCredentials` returns a preset object, `onSubmit` stores the handler, and `showResult`/`showError` push to arrays. Use a fake model that wraps the real `js/model.js` functions and counts `login` calls.
  - `registers a submit handler with the view` asserts that the stored handler is a function after `createLoginController`
  - `valid credentials show the login result` presets `{ username: "alice", password: "pw" }`, calls the stored handler, and expects `results` to `deepEqual` `[{ success: true, user: "alice" }]` and `errors` to `deepEqual` `[]`
  - `missing fields show the validation error and skip login` presets `{ username: "", password: "pw" }`, calls the handler, and expects `errors` to `deepEqual` `["Missing required fields"]`, `results` to `deepEqual` `[]`, and the login call count to equal `0`
  - `each submit runs the flow again` presets valid credentials, calls `handleSubmit()` twice, and expects `results.length` to equal `2`

- [ ] **Step 2: Run `npm test`**
  Expected: FAIL, because `js/controller.js` can't be found.

- [ ] **Step 3: Implement `js/view.js` and `js/controller.js`** with the interfaces above. The view must not import the model or the controller, and the controller must not touch `document`.

- [ ] **Step 4: Run `npm test`**
  Expected: all 11 tests pass (7 model and 4 controller).

- [ ] **Step 5: Commit**
  ```bash
  git add js/view.js js/controller.js test/controller.test.js
  git commit -m "Add view and controller modules with tests"
  ```

### Task 3: Entry point, HTML wiring, remove app.js, README

**Risk tier:** low — mechanical wiring plus documentation, with no new logic

**Depends on:** Task 2

**Files:**
- Create: `js/main.js`
- Modify: `index.html:14` (the script tag)
- Delete: `app.js`
- Modify: `README.md`

**Interfaces:**
- Consumes: `createLoginView`, `createLoginController`, and the model module namespace (`import * as model from "./model.js"`)

- [ ] **Step 1: Create `js/main.js`.** It calls `createLoginController({ model, view: createLoginView(document) })` and does nothing else.

- [ ] **Step 2: In `index.html`**, replace `<script src="app.js"></script>` with `<script type="module" src="js/main.js"></script>`. Then delete `app.js` with `git rm`.

- [ ] **Step 3: Add to `README.md`** a "Running" section (`python3 -m http.server`, then open `http://localhost:8000`, with a note that ES modules don't load over `file://`) and a "Tests" section (`npm test`).

- [ ] **Step 4: Verify**
  - `npm test` passes all 11 tests.
  - `node src/index.js` prints `Hello, world!`.
  - `grep -rn "app.js" --include=*.html --include=*.js --include=*.json .` finds nothing outside `docs/`.
  - `node --check js/main.js` passes (syntax only; it can't run in Node because it uses `document`).
  - Optional manual check: serve the directory, submit an empty form and see `Validation error: Missing required fields` in the console; submit filled fields and see `Logging in: <name>` and then `Login result:`.

- [ ] **Step 5: Commit**
  ```bash
  git add js/main.js index.html README.md
  git commit -m "Wire MVC entry point and remove app.js"
  ```
