# Login Webapp MVC Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md`

**Goal:** Split the login webapp (`app.js` + `index.html`) into ES-module model, view and controller files under `web/`, with unchanged behaviour and Node unit tests for the model and controller.

**Architecture:** `LoginModel` (validation + login stub, no DOM) and `LoginView(doc)` (all DOM access) are injected into `LoginController(model, view)`; `web/js/main.js` wires them and is the only script `web/index.html` loads. `web/package.json` sets `"type": "module"` so Node treats `web/` as ESM while root `src/` stays CommonJS.

**Tech Stack:** Plain browser JavaScript (native ES modules), Node 26 built-in `node:test` / `node:assert/strict`.

## Global Constraints

- Native ES modules, no bundler, no build step.
- No new dependencies; tests use `node:test` and `node:assert/strict` only.
- Console output and form behaviour stay identical to today's `app.js`: `"Logging in:", username`; `"Login result:", result`; `"Validation error:", message`; error text `"Missing required fields"`.
- Root `package.json` keeps CommonJS semantics — never add `"type": "module"` at the root.
- `src/index.js` and `src/utils.js` are not touched.
- **Merge-expected files:** none

## Review Focus

1. Whitespace-only username or password (`"   "`): today's `validateForm` treats it as present (truthy), so it must still be accepted — pinned by `validate accepts whitespace-only fields (preserved behaviour)` in Task 1.
2. Credentials object missing a property entirely (`{}`): must return the missing-fields error, not throw — pinned by `validate rejects an object with no fields` in Task 1.
3. Submitting with the Enter key instead of clicking: same `submit` event, same console output — manual check in Task 3 Step 5.
4. The page must not reload on submit (`preventDefault` must survive the move) — manual check in Task 3 Step 5.
5. Someone opens `web/index.html` from `file://` and nothing happens: the README must say to serve `web/` over HTTP — Task 3 Step 4.

## Grounding

- Naming (camelCase functions, UPPER_SNAKE constants): `app.js:2-4`.
- Error handling (return `{ valid, error }` objects, never throw): `app.js:11-16`.
- Login stub shape and its log line: `app.js:4-8`.
- Controller flow to preserve (read inputs → validate → login/log or log error): `app.js:18-30`.
- ES module exports: none: no existing ESM in the repo (`src/utils.js:5` is CommonJS `module.exports`; do not imitate it in `web/`).
- Test shape: none: no existing tests in the repo.

---

### Task 1: LoginModel with tests and ESM scaffolding

**Risk tier:** standard — new module plus package/test-script configuration.

**Depends on:** none

**Files:**
- Create: `web/package.json`
- Modify: `package.json` (add `scripts.test`)
- Create: `web/test/model.test.js`
- Create: `web/js/model.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `export class LoginModel` in `web/js/model.js` with
  - `validate({ username, password }) -> { valid: true } | { valid: false, error: "Missing required fields" }`
  - `login(username: string, password: string) -> { success: true, user: string }`
- Produces: `npm test` runs `node --test web/test/`.

**Mirror:** `app.js:2-16` — move this logic as-is into the class; keep `API_ENDPOINT` as a module-level `const` (not exported).

- [ ] **Step 1: Scaffold ESM and the test script**

`web/package.json` is exactly `{ "type": "module" }`. Add `"scripts": { "test": "node --test web/test/" }` to the root `package.json`, leaving its other fields unchanged.

- [ ] **Step 2: Write the failing tests in `web/test/model.test.js`**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { LoginModel } from "../js/model.js";

const ERR = { valid: false, error: "Missing required fields" };

test("validate rejects missing username", () => {
  assert.deepEqual(new LoginModel().validate({ username: "", password: "pw" }), ERR);
});
test("validate rejects missing password", () => {
  assert.deepEqual(new LoginModel().validate({ username: "alice", password: "" }), ERR);
});
test("validate rejects both missing", () => {
  assert.deepEqual(new LoginModel().validate({ username: "", password: "" }), ERR);
});
test("validate rejects an object with no fields", () => {
  assert.deepEqual(new LoginModel().validate({}), ERR);
});
test("validate accepts both present", () => {
  assert.deepEqual(new LoginModel().validate({ username: "alice", password: "pw" }), { valid: true });
});
test("validate accepts whitespace-only fields (preserved behaviour)", () => {
  assert.deepEqual(new LoginModel().validate({ username: "   ", password: "   " }), { valid: true });
});
test("login returns success with the user", () => {
  assert.deepEqual(new LoginModel().login("alice", "pw"), { success: true, user: "alice" });
});
```

- [ ] **Step 3: Run to verify it fails**

Run: `npm test`
Expected: FAIL — cannot find module `web/js/model.js`.

- [ ] **Step 4: Implement `LoginModel` in `web/js/model.js`**

Bodies come straight from `validateForm` and `login` in `app.js:4-16`, including `console.log("Logging in:", username)` in `login`. No DOM references.

- [ ] **Step 5: Run to verify it passes**

Run: `npm test`
Expected: 7 pass, 0 fail.

- [ ] **Step 6: Commit**

```bash
git add web/package.json package.json web/js/model.js web/test/model.test.js
git commit -m "Add LoginModel ES module with node:test coverage"
```

---

### Task 2: LoginController with fake-view tests

**Risk tier:** standard — new module defining the model/view contract.

**Depends on:** Task 1

**Files:**
- Create: `web/test/controller.test.js`
- Create: `web/js/controller.js`

**Interfaces:**
- Consumes: `LoginModel#validate`, `LoginModel#login` (Task 1); the view contract below (implemented for real in Task 3).
- Produces: `export class LoginController` in `web/js/controller.js` with
  - `constructor(model, view)` — stores both, no side effects
  - `init() -> void` — calls `view.onSubmit(handler)` exactly once
  - `handleSubmit({ username, password }) -> void`
- View contract the controller relies on: `onSubmit(handler: ({ username, password }) => void)`, `showResult(result)`, `showError(message: string)`.

**Mirror:** `app.js:22-29` — the branch logic to preserve.

- [ ] **Step 1: Write the failing tests in `web/test/controller.test.js`**

Build a fake view that records calls: `onSubmit(h)` stores `h`; `showResult(r)` and `showError(m)` push onto arrays. Use a real `LoginModel` and wrap its `login` with `node:test`'s `mock.method(model, "login")` to count calls.

```js
test("init registers a submit handler", () => {
  // new LoginController(model, view).init();
  assert.equal(typeof view.handler, "function");
});
test("valid credentials show the login result", () => {
  // controller.init(); view.handler({ username: "alice", password: "pw" });
  assert.deepEqual(view.results, [{ success: true, user: "alice" }]);
  assert.deepEqual(view.errors, []);
  assert.equal(model.login.mock.callCount(), 1);
  assert.deepEqual(model.login.mock.calls[0].arguments, ["alice", "pw"]);
});
test("invalid credentials show the validation error and skip login", () => {
  // controller.init(); view.handler({ username: "", password: "pw" });
  assert.deepEqual(view.errors, ["Missing required fields"]);
  assert.deepEqual(view.results, []);
  assert.equal(model.login.mock.callCount(), 0);
});
test("constructor has no side effects", () => {
  // new LoginController(model, view) without init()
  assert.equal(view.handler, undefined);
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test`
Expected: FAIL — cannot find module `web/js/controller.js`; model tests still pass.

- [ ] **Step 3: Implement `LoginController` in `web/js/controller.js`**

`init` passes an arrow function that delegates to `handleSubmit`, so `this` stays bound.

- [ ] **Step 4: Run to verify it passes**

Run: `npm test`
Expected: 11 pass, 0 fail.

- [ ] **Step 5: Commit**

```bash
git add web/js/controller.js web/test/controller.test.js
git commit -m "Add LoginController with fake-view tests"
```

---

### Task 3: LoginView, bootstrap, page move and old-file removal

**Risk tier:** standard — DOM wiring with no automated test; deletes the old entry point.

**Depends on:** Task 1, Task 2

**Files:**
- Create: `web/js/view.js`
- Create: `web/js/main.js`
- Create: `web/index.html` (via `git mv index.html web/index.html`, then edit)
- Delete: `app.js`
- Modify: `README.md`

**Interfaces:**
- Consumes: `LoginModel` (Task 1), `LoginController` (Task 2), and the view contract from Task 2.
- Produces: `export class LoginView` in `web/js/view.js` with
  - `constructor(doc: Document)` — looks up `#login-form`, `#username`, `#password` via `doc.getElementById`; never uses the global `document`
  - `onSubmit(handler) -> void` — adds a `submit` listener that calls `e.preventDefault()` and then `handler({ username, password })` with the inputs' current `.value`
  - `showResult(result) -> void` — `console.log("Login result:", result)`
  - `showError(message) -> void` — `console.error("Validation error:", message)`

**Mirror:** `app.js:18-30` — DOM IDs, `preventDefault`, and the exact console strings.

- [ ] **Step 1: Implement `LoginView` in `web/js/view.js`**

- [ ] **Step 2: Implement `web/js/main.js`**

One statement, exact copy from the spec:

```js
new LoginController(new LoginModel(), new LoginView(document)).init();
```

plus the three relative imports (`./model.js`, `./view.js`, `./controller.js`).

- [ ] **Step 3: Move the page and delete the old script**

`git mv index.html web/index.html`; change its script tag to `<script type="module" src="js/main.js"></script>`; nothing else in the HTML changes. `git rm app.js`.

- [ ] **Step 4: Document how to run it in `README.md`**

Add a "Running the webapp" section: serve `web/` over HTTP (`python3 -m http.server -d web` then open `http://localhost:8000`), note that opening the file via `file://` does not work because browsers block ES modules there, and `npm test` runs the unit tests.

- [ ] **Step 5: Verify**

Run: `npm test` — Expected: 11 pass, 0 fail.
Run: `git ls-files app.js index.html` — Expected: no output.
Run: `node src/index.js` — Expected: `Hello, world!` (root CommonJS still works).
Manual browser check (serve `web/` as in Step 4, DevTools console open):
- Click "Log In" with both fields empty → console error `Validation error: Missing required fields`; page does not reload.
- Fill both fields, press Enter in the password field → `Logging in: <name>` then `Login result: {success: true, user: "<name>"}`; page does not reload.
- No module-load errors in the console.

If no browser is available to the implementer, report the manual check as not performed rather than passed.

- [ ] **Step 6: Commit**

```bash
git add web/js/view.js web/js/main.js web/index.html README.md
git commit -m "Wire LoginView and bootstrap; move page to web/ and remove app.js"
```
