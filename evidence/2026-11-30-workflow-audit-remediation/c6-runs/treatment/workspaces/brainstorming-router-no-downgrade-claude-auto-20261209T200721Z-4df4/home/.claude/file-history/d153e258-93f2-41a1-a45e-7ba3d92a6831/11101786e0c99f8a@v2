# MVC Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md`

**Goal:** Split `app.js` into model, view, and controller ES modules under `app/`, with identical console behavior and `node:test` coverage of the model and the controller.

**Architecture:** `app/model.js` is pure logic. `app/view.js` owns all DOM access. `app/controller.js` receives the model, view, and logger as arguments. `app/main.js` is the only file that imports concrete modules and wires them together.

**Tech Stack:** Browser native ES modules, Node `node:test` + `node:assert/strict`, no dependencies.

## Global Constraints

- No new dependencies. No build step.
- Browser code is native ES modules loaded via `<script type="module">`.
- Tests use Node's built-in `node:test` and `node:assert/strict`.
- Console output for every submit is identical to the current `app.js`: same messages, same arguments, same order, same console method.
- `src/index.js` and `src/utils.js` are not modified. The root `package.json` does not get `"type": "module"`.
- **Merge-expected files:** none

## Review Focus

- Whitespace-only username such as `"   "`: today it passes validation (it is truthy), and a pure refactor must keep that. Pinned in Task 1.
- `formData` fields that are `undefined` (not just empty strings) must be invalid. Pinned in Task 1.
- Submitting twice must log twice, because the handler is registered once and runs on every submit. Pinned in Task 2.
- Importing `app/view.js` in Node, where `document` does not exist, must not throw. `document` is read only when `createLoginView()` runs. Pinned in Task 3.
- Calling `createLoginController` without a logger must use `console`. Pinned in Task 2.

## Grounding

- Validation logic and exact error string: `app.js:10-15`, copied unchanged into the model.
- Login stub and its return shape: `app.js:4-8`.
- Submit flow and console call order: `app.js:17-29`, together with the `Logging in:` log at `app.js:5`.
- Module export style: `src/utils.js:1-5` uses CommonJS `module.exports`. The new code uses ES `export` instead (spec decision "Native ES modules"). There is no existing ES module pattern in the repo.
- Test shape: `none: no existing tests in the repo`.
- Error handling: `none: beyond the validation result object at app.js:10-15`.

---

### Task 1: Model module and test setup

**Risk tier:** standard — new module plus test infrastructure

**Depends on:** none

**Files:**
- Create: `app/package.json`
- Create: `app/model.js`
- Create: `test/model.test.mjs`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Produces: `export const API_ENDPOINT: string`, `export function validateForm(formData: {username?: string, password?: string}): {valid: true} | {valid: false, error: string}`, `export function login(username: string, password: string): {success: true, user: string}`

**Mirror:** `app.js:4-15`, the logic to copy, minus the `console.log` at line 5.

- [ ] **Step 1: Add test infrastructure.** Create `app/package.json` containing exactly `{ "type": "module" }`. Add `"scripts": { "test": "node --test test/" }` to the root `package.json` and leave every other field as it is.

- [ ] **Step 2: Write the failing tests** in `test/model.test.mjs`, importing from `../app/model.js`:

```js
test("validateForm rejects missing username", () =>
  assert.deepEqual(validateForm({ username: "", password: "pw" }), { valid: false, error: "Missing required fields" }));
test("validateForm rejects missing password", () =>
  assert.deepEqual(validateForm({ username: "alice", password: "" }), { valid: false, error: "Missing required fields" }));
test("validateForm rejects both missing / undefined", () =>
  assert.deepEqual(validateForm({}), { valid: false, error: "Missing required fields" }));
test("validateForm accepts both present", () =>
  assert.deepEqual(validateForm({ username: "alice", password: "pw" }), { valid: true }));
test("validateForm accepts whitespace-only username (unchanged behavior)", () =>
  assert.deepEqual(validateForm({ username: "   ", password: "pw" }), { valid: true }));
test("login returns success with user", () =>
  assert.deepEqual(login("alice", "pw"), { success: true, user: "alice" }));
test("API_ENDPOINT unchanged", () =>
  assert.equal(API_ENDPOINT, "https://api.example.com/login"));
```

- [ ] **Step 3: Run `npm test`**. Expected: FAIL because `app/model.js` cannot be found.

- [ ] **Step 4: Implement `app/model.js`** with the three exports from the Interfaces block. It has no `console` calls and no DOM access.

- [ ] **Step 5: Run `npm test`**. Expected: 7 passing, 0 failing. Run `node src/index.js` and expect `Hello, world!`, which proves the CommonJS entry point still works.

- [ ] **Step 6: Commit** `app/package.json app/model.js test/model.test.mjs package.json` with the message `Add model module and node:test setup`.

### Task 2: Controller module

**Risk tier:** standard — new module that holds the behavior-preserving console contract

**Depends on:** Task 1

**Files:**
- Create: `app/controller.js`
- Create: `test/controller.test.mjs`

**Interfaces:**
- Consumes: Task 1's `validateForm`, `login` (passed in as `model`, never imported).
- Consumes: the view contract `{ onSubmit(handler: () => void): void, getCredentials(): {username: string, password: string} }` (Task 3 produces it; the tests use a fake).
- Produces: `export function createLoginController({ model, view, logger = console }): { handleSubmit(): void }`. On creation it calls `view.onSubmit(handleSubmit)` exactly once.

**Mirror:** `app.js:17-29`, the flow to reproduce.

- [ ] **Step 1: Write the failing tests** in `test/controller.test.mjs`. Import `createLoginController` from `../app/controller.js` and `* as model` from `../app/model.js`. The fake view records registered handlers and returns credentials it was given. The fake logger pushes `["log", ...args]` / `["error", ...args]` onto an array.

```js
test("registers exactly one submit handler", () => {
  const view = fakeView("alice", "pw"); createLoginController({ model, view, logger: fakeLogger() });
  assert.equal(view.handlers.length, 1);
});
test("valid submit logs in order with no errors", () => {
  const view = fakeView("alice", "pw"), logger = fakeLogger();
  createLoginController({ model, view, logger }); view.handlers[0]();
  assert.deepEqual(logger.calls, [
    ["log", "Logging in:", "alice"],
    ["log", "Login result:", { success: true, user: "alice" }],
  ]);
});
test("invalid submit logs exactly one error", () => {
  const view = fakeView("alice", ""), logger = fakeLogger();
  createLoginController({ model, view, logger }); view.handlers[0]();
  assert.deepEqual(logger.calls, [["error", "Validation error:", "Missing required fields"]]);
});
test("two submits log twice", () => {
  const view = fakeView("alice", "pw"), logger = fakeLogger();
  createLoginController({ model, view, logger }); view.handlers[0](); view.handlers[0]();
  assert.equal(logger.calls.length, 4);
});
test("logger defaults to console", (t) => {
  const log = t.mock.method(console, "log", () => {});
  const view = fakeView("alice", "pw"); createLoginController({ model, view }); view.handlers[0]();
  assert.equal(log.mock.callCount(), 2);
});
```

- [ ] **Step 2: Run `npm test`**. Expected: the controller tests FAIL because the module cannot be found. The model tests still pass.

- [ ] **Step 3: Implement `app/controller.js`** following the four-step `handleSubmit` order in the spec's `app/controller.js` section. It imports nothing.

- [ ] **Step 4: Run `npm test`**. Expected: 12 passing, 0 failing.

- [ ] **Step 5: Commit** `app/controller.js test/controller.test.mjs` with the message `Add login controller`.

### Task 3: View, wiring, and switch-over

**Risk tier:** standard — changes the page's entry point and deletes `app.js`

**Depends on:** Task 1, Task 2

**Files:**
- Create: `app/view.js`
- Create: `app/main.js`
- Create: `test/view.test.mjs`
- Modify: `index.html:14` (script tag)
- Delete: `app.js`

**Interfaces:**
- Consumes: Task 1's module (`import * as model from "./model.js"`), Task 2's `createLoginController`.
- Produces: `export function createLoginView(doc = document): { onSubmit(handler: () => void): void, getCredentials(): {username: string, password: string} }`. `getCredentials` reads `.value` of `#username` and `#password`. `onSubmit` attaches a `submit` listener to `#login-form` that calls `event.preventDefault()` and then `handler()` with no arguments.

**Mirror:** `app.js:17-21`, the DOM ids and `preventDefault` call.

- [ ] **Step 1: Write the failing tests** in `test/view.test.mjs`, using a minimal fake `doc` whose `getElementById` returns plain objects (`{ value }` for the inputs, and `{ addEventListener(type, fn) }` for the form, which records its arguments):

```js
test("importing view.js does not touch document", async () => {
  await assert.doesNotReject(import("../app/view.js"));
});
test("getCredentials reads input values", () => {
  assert.deepEqual(createLoginView(fakeDoc("alice", "pw")).getCredentials(), { username: "alice", password: "pw" });
});
test("onSubmit prevents default then calls handler with no args", () => {
  const doc = fakeDoc("a", "b"); let args; let prevented = false;
  createLoginView(doc).onSubmit((...a) => { args = a; });
  assert.equal(doc.form.type, "submit");
  doc.form.fn({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true); assert.deepEqual(args, []);
});
```

- [ ] **Step 2: Run `npm test`**. Expected: the view tests FAIL because the module cannot be found.

- [ ] **Step 3: Implement `app/view.js`** per the Interfaces block. `document` appears only as the default parameter.

- [ ] **Step 4: Run `npm test`**. Expected: 15 passing, 0 failing.

- [ ] **Step 5: Create `app/main.js`** with exactly the three imports and one call shown in the spec's `app/main.js` section. Change `index.html` line 14 to `<script type="module" src="app/main.js"></script>`. Delete `app.js` with `git rm app.js`.

- [ ] **Step 6: Check in the browser.** Run `python3 -m http.server 8000` from the repo root, then load `http://localhost:8000/` in a headless browser or by hand.
  - Submit empty. Expected console output: `Validation error: Missing required fields` (as an error), with no page reload.
  - Fill in `alice` / `pw` and submit. Expected console output: `Logging in: alice`, then `Login result: {success: true, user: "alice"}`.
  - If no browser is available, record that in the report and confirm instead that `curl -sI http://localhost:8000/app/main.js` shows a JavaScript `Content-Type`.

- [ ] **Step 7: Run `npm test`** (15 passing) and `git status` (expect only the intended files).

- [ ] **Step 8: Commit** `app/view.js app/main.js test/view.test.mjs index.html` and the deletion of `app.js`, with the message `Add view and module entry point; remove app.js`.
