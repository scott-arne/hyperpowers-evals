# Login Form MVC Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md`

**Goal:** Split the browser login form in `app.js` into separate model, view and controller ES modules, keeping its behavior identical and adding unit tests.

**Architecture:** Passive-view MVC. `js/model.js` holds pure logic, `js/view.js` holds DOM access, and `js/controller.js` receives both as arguments and connects view submit events to model calls. `js/main.js` wires the real objects together, and `index.html` loads it with `<script type="module">`.

**Tech Stack:** Browser JavaScript (native ES modules, no bundler), Node 26 built-in `node:test` and `node:assert/strict`.

## Global Constraints

- Native ES modules, no bundler, no runtime or dev dependencies.
- Tests use Node's built-in `node:test` and `node:assert`.
- Only `js/view.js` and `js/main.js` may reference `document` or other browser globals.
- `src/index.js` and `src/utils.js` are out of scope and stay CommonJS and untouched.
- Console output must match `app.js` exactly: `"Logging in:", username`, `"Login result:", result`, `"Validation error:", message`.
- Validation error text is exactly `"Missing required fields"`.
- **Merge-expected files:** `package.json`

## Review Focus

1. **Whitespace-only fields** (`"   "`): `app.js` treats them as present because they are truthy. A refactor must not quietly start trimming them. Pinned by `validateForm treats whitespace as present` in Task 1.
2. **Missing form markup**: a page without `#login-form` should fail at startup with a clear message, not throw a `null` property error on first use. Pinned by `createLoginView throws when the form is missing` in Task 3.
3. **Repeated submissions**: each submit must validate and log again, with no state carried over from earlier submissions. Pinned by `controller handles each submission independently` in Task 2.
4. **Invalid input must never reach login**: a failed validation must not call `model.login`, because the real version would send a network request. Pinned by `invalid input shows error and skips login` in Task 2.
5. **Opening `index.html` from disk** (`file://`): module loading fails silently in the browser. This can't be unit-tested, so the README note in Task 3 and the manual HTTP check in Task 3 Step 6 cover it.

## Grounding

- Current behavior to preserve: `app.js:2` (API_ENDPOINT), `app.js:4-8` (`login` stub and its log line), `app.js:10-15` (`validateForm`), `app.js:17-29` (submit handler: `preventDefault`, reads `#username`/`#password`, logs result or error).
- Markup the view binds to: `index.html:8-12` (`#login-form`, `#username`, `#password`).
- Naming: camelCase function names, double-quoted strings, 2-space indent, as in `app.js:1-29`.
- Exports: `src/utils.js:5` uses CommonJS `module.exports`. The new code uses ES `export` instead (spec decision), so don't copy this one.
- Error handling: `app.js:10-15` returns failures as values. Keep that pattern.
- Test shape: none, because the repo has no tests yet. Use `node:test` `test()` blocks with `node:assert/strict`, one file per module under `test/`.

---

### Task 1: Model module and test setup

**Risk tier:** standard — new module plus project test setup (`js/package.json`, `npm test`)

**Depends on:** none

**Files:**
- Create: `js/package.json`
- Create: `js/model.js`
- Create: `test/model.test.mjs`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Produces:
  - `export const API_ENDPOINT = "https://api.example.com/login"`
  - `export function validateForm({ username, password })` → `{ valid: true }` | `{ valid: false, error: "Missing required fields" }`
  - `export function login(username, password)` → `{ success: true, user: username }`, logs `console.log("Logging in:", username)`

**Mirror:** `app.js:2-15`. Move these functions over unchanged apart from adding `export` and destructuring the argument.

- [ ] **Step 1: Add test setup**

`js/package.json` contains exactly `{ "type": "module" }`. In the root `package.json`, add `"scripts": { "test": "node --test" }` and change nothing else.

- [ ] **Step 2: Write the failing tests in `test/model.test.mjs`**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateForm, login, API_ENDPOINT } from "../js/model.js";

test("validateForm rejects missing username", () => {
  assert.deepEqual(validateForm({ username: "", password: "x" }),
    { valid: false, error: "Missing required fields" });
});
test("validateForm rejects missing password", () => {
  assert.deepEqual(validateForm({ username: "alice", password: "" }),
    { valid: false, error: "Missing required fields" });
});
test("validateForm accepts both fields", () => {
  assert.deepEqual(validateForm({ username: "alice", password: "x" }), { valid: true });
});
test("validateForm treats whitespace as present", () => {
  assert.deepEqual(validateForm({ username: "   ", password: " " }), { valid: true });
});
test("login returns success with the user", (t) => {
  t.mock.method(console, "log", () => {});
  assert.deepEqual(login("alice", "x"), { success: true, user: "alice" });
  assert.deepEqual(console.log.mock.calls[0].arguments, ["Logging in:", "alice"]);
});
test("API_ENDPOINT is unchanged", () => {
  assert.equal(API_ENDPOINT, "https://api.example.com/login");
});
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `js/model.js`.

- [ ] **Step 4: Implement `js/model.js`**

Write the three exports listed under Interfaces. The module must not reference `document` or `window`.

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: 6 tests pass, 0 fail.

- [ ] **Step 6: Commit**

```bash
git add js/package.json js/model.js test/model.test.mjs package.json
git commit -m "Add login model module with tests"
```

---

### Task 2: Controller module

**Risk tier:** standard — new module holding the app's control flow

**Depends on:** Task 1

**Files:**
- Create: `js/controller.js`
- Create: `test/controller.test.mjs`

**Interfaces:**
- Consumes: the model shape from Task 1 (`validateForm`, `login`). In tests, it is replaced by a fake with the same method names.
- Produces: `export function createLoginController({ model, view })` → `undefined`. It calls `view.onSubmit(handler)` exactly once. For each `handler({ username, password })` call: run `model.validateForm({ username, password })`. If the result is invalid, call `view.showError(result.error)` and return without calling `model.login`. If valid, call `view.showSuccess(model.login(username, password))`.
- View contract it relies on (Task 3 implements it): `onSubmit(handler)`, `showSuccess(result)`, `showError(message)`.

**Mirror:** `app.js:21-28`. This is the branching logic to move, with the DOM reads replaced by the handler argument.

- [ ] **Step 1: Write the failing tests in `test/controller.test.mjs`**

Write a `fakeView()` helper that returns `{ handler, successes: [], errors: [], onSubmit(h) { this.handler = h }, showSuccess(r) { this.successes.push(r) }, showError(m) { this.errors.push(m) } }`. Write a `fakeModel(valid)` helper whose `validateForm` returns `{ valid: true }` or `{ valid: false, error: "Missing required fields" }` depending on `valid`. Its `login` records its arguments in `calls` and returns `{ success: true, user: username }`.

```js
test("registers exactly one submit handler", () => {
  const view = fakeView();
  createLoginController({ model: fakeModel(true), view });
  assert.equal(typeof view.handler, "function");
});
test("invalid input shows error and skips login", () => {
  const view = fakeView(); const model = fakeModel(false);
  createLoginController({ model, view });
  view.handler({ username: "", password: "" });
  assert.deepEqual(view.errors, ["Missing required fields"]);
  assert.deepEqual(model.calls, []);
  assert.deepEqual(view.successes, []);
});
test("valid input logs in and shows the result", () => {
  const view = fakeView(); const model = fakeModel(true);
  createLoginController({ model, view });
  view.handler({ username: "alice", password: "x" });
  assert.deepEqual(model.calls, [["alice", "x"]]);
  assert.deepEqual(view.successes, [{ success: true, user: "alice" }]);
  assert.deepEqual(view.errors, []);
});
test("controller handles each submission independently", () => {
  const view = fakeView(); const model = fakeModel(true);
  createLoginController({ model, view });
  view.handler({ username: "a", password: "1" });
  view.handler({ username: "b", password: "2" });
  assert.deepEqual(model.calls, [["a", "1"], ["b", "2"]]);
  assert.equal(view.successes.length, 2);
});
test("integrates with the real model", (t) => {
  t.mock.method(console, "log", () => {});
  const view = fakeView();
  createLoginController({ model: realModel, view });  // import * as realModel from "../js/model.js"
  view.handler({ username: "alice", password: "" });
  assert.deepEqual(view.errors, ["Missing required fields"]);
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm test`
Expected: the controller tests FAIL with `ERR_MODULE_NOT_FOUND` for `js/controller.js`. The model tests still pass.

- [ ] **Step 3: Implement `createLoginController({ model, view })` in `js/controller.js`**

The controller must not import `model.js` or `view.js`, and must not reference `document`.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm test`
Expected: 11 tests pass, 0 fail.

- [ ] **Step 5: Commit**

```bash
git add js/controller.js test/controller.test.mjs
git commit -m "Add login controller with tests"
```

---

### Task 3: View, entry point and switchover

**Risk tier:** standard — replaces the live entry point and changes how the page loads

**Depends on:** Task 1, Task 2

**Files:**
- Create: `js/view.js`
- Create: `js/main.js`
- Create: `test/view.test.mjs`
- Modify: `index.html:13` (script tag)
- Modify: `README.md` (add "Running" section)
- Delete: `app.js`

**Interfaces:**
- Consumes: `createLoginController({ model, view })` from Task 2, and the model module from Task 1, imported as `* as model`.
- Produces: `export function createLoginView(root = document)` → `{ onSubmit(handler), showSuccess(result), showError(message) }`.
  - It looks up the form with `root.getElementById("login-form")`. If that returns `null`, it throws `new Error("Login form #login-form not found")` immediately.
  - `onSubmit(handler)` adds a `"submit"` listener that calls `e.preventDefault()`, reads `root.getElementById("username").value` and `root.getElementById("password").value`, and calls `handler({ username, password })`.
  - `showSuccess(result)` calls `console.log("Login result:", result)`.
  - `showError(message)` calls `console.error("Validation error:", message)`.

**Mirror:** `app.js:17-29`. These are the DOM reads and console lines to move over unchanged.

- [ ] **Step 1: Write the failing tests in `test/view.test.mjs`**

These use a hand-written fake `root`, not a real DOM.

```js
test("createLoginView throws when the form is missing", () => {
  assert.throws(() => createLoginView({ getElementById: () => null }),
    { message: "Login form #login-form not found" });
});
test("onSubmit prevents default and passes field values", () => {
  let listener;
  const els = {
    "login-form": { addEventListener: (type, fn) => { assert.equal(type, "submit"); listener = fn; } },
    username: { value: "alice" }, password: { value: "x" },
  };
  const view = createLoginView({ getElementById: (id) => els[id] ?? null });
  const got = [];
  view.onSubmit((v) => got.push(v));
  let prevented = false;
  listener({ preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
  assert.deepEqual(got, [{ username: "alice", password: "x" }]);
});
test("showSuccess and showError log like app.js", (t) => {
  t.mock.method(console, "log", () => {});
  t.mock.method(console, "error", () => {});
  const view = createLoginView({ getElementById: () => ({ addEventListener() {} }) });
  view.showSuccess({ success: true, user: "a" });
  view.showError("Missing required fields");
  assert.deepEqual(console.log.mock.calls[0].arguments, ["Login result:", { success: true, user: "a" }]);
  assert.deepEqual(console.error.mock.calls[0].arguments, ["Validation error:", "Missing required fields"]);
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm test`
Expected: the view tests FAIL with `ERR_MODULE_NOT_FOUND` for `js/view.js`.

- [ ] **Step 3: Implement `createLoginView` in `js/view.js` and the entry point in `js/main.js`**

`js/main.js` holds exactly the three imports and the one call shown in the spec's `js/main.js` section. Importing `view.js` must not touch `document` at load time: the default `root = document` is evaluated only when `createLoginView()` is called.

- [ ] **Step 4: Switch the page over**

In `index.html`, replace `<script src="app.js"></script>` with `<script type="module" src="js/main.js"></script>`. Delete `app.js` with `git rm app.js`. Add a `## Running` section to `README.md` saying that browsers won't load ES modules from `file://`, so the page must be served from the repo root with a static server such as `python3 -m http.server` and opened at `http://localhost:8000/`. Also say that `npm test` runs the unit tests.

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: 14 tests pass, 0 fail.

- [ ] **Step 6: Check the real page by hand**

Run `python3 -m http.server 8000` from the repo root and load `http://localhost:8000/` in a headless browser (for example Playwright or Chromium `--headless`), watching the console. Submit with both fields empty: expect exactly `Validation error: Missing required fields`. Fill in `alice` / `x` and submit: expect `Logging in: alice`, then `Login result: {success: true, user: "alice"}`. Expect no other console errors and no page reload. If no headless browser is available, say so in the task report rather than claiming the check passed.

- [ ] **Step 7: Commit**

```bash
git add js/view.js js/main.js test/view.test.mjs index.html README.md
git commit -m "Wire login view and entry point; remove app.js"
```
