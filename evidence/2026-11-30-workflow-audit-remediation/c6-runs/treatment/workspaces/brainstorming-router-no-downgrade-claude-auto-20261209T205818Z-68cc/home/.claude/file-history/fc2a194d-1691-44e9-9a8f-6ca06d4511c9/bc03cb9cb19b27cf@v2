# MVC Refactor of the Login Webapp — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md`

**Goal:** Split the single-file login webapp (`app.js` + `index.html`) into `web/model.js`, `web/view.js` and `web/controller.js`, with identical behavior and `node:test` tests for the model and controller.

**Architecture:** A passive view (the only module that touches `document`), a model that has no DOM, and a controller wired between them by `web/main.js`. Native ES modules with no build step. `web/package.json` sets `"type": "module"` so the root's CommonJS `src/` keeps working.

**Tech Stack:** Plain browser JavaScript (ES modules), Node v26 `node:test` + `node:assert/strict`, no dependencies.

## Global Constraints

- No npm dependencies (runtime or dev).
- `src/index.js` and `src/utils.js` stay unchanged. The root `package.json` keeps `"main": "src/index.js"` and does not get `"type": "module"`.
- Console output must match the old `app.js` exactly:
  - valid submit: `console.log("Logging in:", username)`, then `console.log("Login result:", result)`
  - invalid submit: `console.error("Validation error:", "Missing required fields")`
- Nothing new is rendered on the page.
- `login()` stays a synchronous stub that returns `{ success: true, user: username }`.
- Layer modules use factory functions, not classes.
- Only `web/view.js` touches `document`. `console.log("Logging in:", …)` stays in the model's `login()`.

## Review Focus

1. **Whitespace-only fields.** A username of `" "` passes validation today, because the check only tests truthiness. A pure refactor has to keep that. (Task 1 test: `validateForm accepts whitespace-only values (behavior preserved)`.)
2. **Password stays out of the console.** Only the username is logged. A refactor that logs the credentials object would leak the password. (Task 1 test: `login logs the username only`.)
3. **Repeated submits.** Each submit should run validation and login once. The controller must register exactly one handler. (Task 2 test: `createController registers exactly one submit handler`.)
4. **Credentials read at submit time, not at wiring time.** If the controller caches values when it's created, edits typed afterwards are ignored. (Task 2 test: `handleSubmit reads credentials on each call`.)
5. **Opening `index.html` from `file://`.** Browsers block ES modules there, so the page silently does nothing. The README must say to serve the folder. (Task 3: README step and manual check.)

## Grounding

- Naming (camelCase functions, `UPPER_SNAKE` constants): `app.js:2-15`
- Validation result shape (`{ valid, error }`, not exceptions): `app.js:10-15`
- Submit flow and console messages to preserve: `app.js:17-28`
- Test shape: `none: no existing tests in the repo`. Use `node:test`'s `test()` with `node:assert/strict`, and `t.mock.method(console, "log")` to spy on console output.
- Module system: `src/utils.js:1-5` and `src/index.js:1` are CommonJS, which is why ESM is scoped to `web/`.

---

### Task 1: Scaffold `web/` and extract the model

**Risk tier:** standard — new package scope, test infrastructure and the first module

**Depends on:** none

**Files:**
- Create: `web/package.json`
- Create: `web/model.js`
- Create: `web/test/model.test.js`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Produces:
  - `export const API_ENDPOINT = "https://api.example.com/login"`
  - `export function validateForm({ username, password }): { valid: true } | { valid: false, error: "Missing required fields" }`
  - `export function login(username: string, password: string): { success: true, user: string }`. Calls `console.log("Logging in:", username)`.
- `web/package.json` exactly: `{"private": true, "type": "module", "scripts": {"test": "node --test"}}`
- Root `package.json` adds `"scripts": {"test": "npm --prefix web test"}`. Everything else stays the same.

**Mirror:** `app.js:2-15`. Move these definitions over unchanged except for adding `export` (and destructuring in `validateForm`). Keep the `// Stub: would POST to API_ENDPOINT in real app` comment.

- [ ] **Step 1: Create `web/package.json` and the root `test` script** with the values above.

- [ ] **Step 2: Write the failing tests** in `web/test/model.test.js`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { API_ENDPOINT, validateForm, login } from "../model.js";

test("API_ENDPOINT is unchanged", () => {
  assert.equal(API_ENDPOINT, "https://api.example.com/login");
});
test("validateForm accepts both fields present", () => {
  assert.deepEqual(validateForm({ username: "a", password: "b" }), { valid: true });
});
test("validateForm rejects missing username", () => {
  assert.deepEqual(validateForm({ username: "", password: "b" }), { valid: false, error: "Missing required fields" });
});
test("validateForm rejects missing password", () => {
  assert.deepEqual(validateForm({ username: "a", password: "" }), { valid: false, error: "Missing required fields" });
});
test("validateForm rejects both missing", () => {
  assert.deepEqual(validateForm({ username: "", password: "" }), { valid: false, error: "Missing required fields" });
});
test("validateForm accepts whitespace-only values (behavior preserved)", () => {
  assert.deepEqual(validateForm({ username: " ", password: " " }), { valid: true });
});
test("login returns success with the user", (t) => {
  t.mock.method(console, "log", () => {});
  assert.deepEqual(login("alice", "pw"), { success: true, user: "alice" });
});
test("login logs the username only", (t) => {
  const log = t.mock.method(console, "log", () => {});
  login("alice", "secret");
  assert.equal(log.mock.callCount(), 1);
  assert.deepEqual(log.mock.calls[0].arguments, ["Logging in:", "alice"]);
});
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test` (from the repo root)
Expected: FAIL. The import of `../model.js` can't be resolved (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 4: Implement `web/model.js`** with the three exports from Interfaces.

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: PASS, 8 tests, 0 failures.

- [ ] **Step 6: Commit**

```bash
git add package.json web/package.json web/model.js web/test/model.test.js
git commit -m "Add web/ package and extract login model"
```

---

### Task 2: Controller

**Risk tier:** standard — the core wiring logic between layers

**Depends on:** Task 1

**Files:**
- Create: `web/controller.js`
- Create: `web/test/controller.test.js`

**Interfaces:**
- Consumes: the model's interface from Task 1 (`validateForm`, `login`), passed in as an object.
- Consumes (view contract; implemented in Task 3): `view.getCredentials(): { username, password }`, `view.onSubmit(handler: () => void): void`, `view.showResult(result): void`, `view.showError(error: string): void`.
- Produces: `export function createController(model, view): { handleSubmit: () => void }`. It calls `view.onSubmit(handleSubmit)` exactly once while it is being created.
- `handleSubmit` invariants: calls `view.getCredentials()` on every call. If `model.validateForm({ username, password }).valid`, it calls `view.showResult(model.login(username, password))`. Otherwise it calls `view.showError(validation.error)`. It never touches `document` or `console`.

**Mirror:** `app.js:19-27`, the branch structure being moved.

- [ ] **Step 1: Write the failing tests** in `web/test/controller.test.js`

Fixtures (in the test file):
- `fakeView(creds)` returns an object that records calls. `getCredentials` returns the current `creds` (and the test can change them). `onSubmit` stores the handler and counts registrations. `showResult` and `showError` record their arguments.
- `spyModel({ valid })` returns `validateForm` (records its argument, then returns `{ valid: true }` or `{ valid: false, error: "Missing required fields" }`) and `login` (records its arguments, then returns `{ success: true, user: <username> }`).

Tests and assertions:
- `createController registers exactly one submit handler`: after `createController(model, view)`, the registration count is `1` and the stored handler `=== controller.handleSubmit`.
- `valid credentials call login and showResult`: with creds `{ username: "alice", password: "pw" }` and `valid: true`, call the stored handler. `validateForm` received `{ username: "alice", password: "pw" }`. `login` was called once with `("alice", "pw")`. `showResult` was called once with `deepEqual { success: true, user: "alice" }`. `showError` was not called.
- `invalid credentials call showError only`: with `valid: false`, `showError` was called once with `"Missing required fields"`, and `login` and `showResult` were not called.
- `handleSubmit reads credentials on each call`: create the controller with creds `{ username: "a", password: "b" }`, change them to `{ username: "c", password: "d" }`, then call `handleSubmit`. `login` received `("c", "d")`.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL in `controller.test.js` (`ERR_MODULE_NOT_FOUND` for `../controller.js`). The model tests still pass.

- [ ] **Step 3: Implement `createController(model, view)` in `web/controller.js`** per the invariants above.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm test`
Expected: PASS, 12 tests, 0 failures.

- [ ] **Step 5: Commit**

```bash
git add web/controller.js web/test/controller.test.js
git commit -m "Add login controller with tests"
```

---

### Task 3: View, entry point, page move and cleanup

**Risk tier:** standard — replaces the live entry point and deletes the old files

**Depends on:** Task 1, Task 2

**Files:**
- Create: `web/view.js`
- Create: `web/main.js`
- Create: `web/index.html` (moved from `index.html`)
- Delete: `app.js`, `index.html`
- Modify: `README.md`

**Interfaces:**
- Consumes: `createController(model, view)` from Task 2. The model is `import * as model from "./model.js"` (Task 1).
- Produces: `export function createView(doc)`, which returns:
  - `getCredentials()`: `{ username: doc.getElementById("username").value, password: doc.getElementById("password").value }`, read on each call
  - `onSubmit(handler)`: adds a `submit` listener on `doc.getElementById("login-form")` that calls `e.preventDefault()` and then `handler()`
  - `showResult(result)`: `console.log("Login result:", result)`
  - `showError(error)`: `console.error("Validation error:", error)`
- `web/main.js` contains only the imports and `createController(model, createView(document));`.

**Mirror:** `app.js:17-28` for the DOM ids, `preventDefault` and the exact console messages.

- [ ] **Step 1: Implement `web/view.js`** per Interfaces. The view has no unit test (decided in the spec). Step 6 checks it by hand.

- [ ] **Step 2: Implement `web/main.js`** per Interfaces.

- [ ] **Step 3: Move the page.** Run `git mv index.html web/index.html`. Then, in that file, replace `<script src="app.js"></script>` with `<script type="module" src="main.js"></script>`. Leave the rest of the markup unchanged.

- [ ] **Step 4: Delete the old script** with `git rm app.js`.

- [ ] **Step 5: Update `README.md`.** Add a "Running the webapp" section: run `npx serve web` and open the URL it prints. Note that opening `web/index.html` straight from the file system won't work, because browsers block ES modules over `file://`. Add a "Tests" section: `npm test`.

- [ ] **Step 6: Verify**

Run: `npm test`
Expected: PASS, 12 tests, 0 failures.

Run: `node --check web/view.js && node --check web/main.js && node src/index.js`
Expected: no syntax errors. `node src/index.js` prints `Hello, world!`, which confirms `src/` is unaffected.

Manual browser check: run `npx serve web`, open the URL and open the dev-tools console.
- Click **Log In** with both fields empty. Expected: exactly one `console.error` reading `Validation error: Missing required fields`. The page does not reload.
- Fill in `alice` / `pw` and submit. Expected: `Logging in: alice`, then `Login result: {success: true, user: 'alice'}`. The password does not appear.
- Submit again. Expected: the same two lines, once each (no duplicate handlers).

- [ ] **Step 7: Commit**

```bash
git add web/view.js web/main.js web/index.html README.md
git commit -m "Add view and entry point; move page into web/ and remove app.js"
```
