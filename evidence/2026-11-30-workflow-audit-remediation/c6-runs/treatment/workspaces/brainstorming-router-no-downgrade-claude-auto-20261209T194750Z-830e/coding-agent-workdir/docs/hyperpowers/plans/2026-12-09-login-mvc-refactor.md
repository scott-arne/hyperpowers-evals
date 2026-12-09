# Login Webapp MVC Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md`

**Goal:** Split the login page's single `app.js` into model, view and controller ES modules under `login/`, with identical behavior and `node:test` unit tests.

**Architecture:** `login/model.js` holds pure functions, `login/view.js` owns all DOM access, and `login/controller.js` connects them through constructor injection (`createLoginController({ model, view, logger })`). `app.js` becomes a bootstrap loaded by `index.html` as a module.

**Tech Stack:** Browser ES modules, no build step. Node `node:test` + `node:assert/strict` for tests (local Node is v26.14.0).

## Global Constraints

- No new npm dependencies.
- `src/index.js` and `src/utils.js` are not modified. The root `package.json` gets no `"type"` field, so the root stays CommonJS.
- Console output must match today's exactly: `console.log("Logging in:", username)`, `console.log("Login result:", { success: true, user: username })`, `console.error("Validation error:", "Missing required fields")`.
- The validation error string is exactly `"Missing required fields"`. `API_ENDPOINT` is exactly `"https://api.example.com/login"`.
- The DOM ids are unchanged: `login-form`, `username`, `password`.
- `npm test` runs `node --test login/test/` and must pass.
- Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Merge-expected files:** `package.json`

## Review Focus

1. **Whitespace-only fields** (`username: "   "`): today these count as present, so validation passes. The refactor must not quietly start trimming. This is pinned by a model test in Task 1.
2. **Submitting twice:** each submit is handled on its own, with no state carried between them. This is pinned by a controller test in Task 2.
3. **Opening `index.html` via `file://`:** module scripts are blocked there. The README has to say to serve over HTTP. Covered in Task 3's README step and manual check.
4. **Submitting with the Enter key:** it fires the same `submit` event, so the page must not reload. Covered by Task 3's manual check.
5. **The model's `login` logs through `console`, not the injected logger:** the spec keeps `"Logging in:"` inside `model.login` unchanged. The implementer must not move it into the controller, or the order and source of the logs would change. Task 1's model test pins the return value, and Task 3's manual check confirms the order.

## Grounding

- Naming and exports: `src/utils.js:1-5`, camelCase function declarations with a named-export object. The new code uses ES `export` instead of `module.exports`, as the spec requires.
- Validation result shape: `app.js:10-15`, where `validateForm` returns `{ valid: false, error }` or `{ valid: true }`. This moves over unchanged.
- Error handling: `app.js:22-27`, where validation failures go to `console.error("Validation error:", …)` and success goes to `console.log("Login result:", …)`.
- DOM wiring: `app.js:17-20`, with `getElementById` + `addEventListener("submit")` + `e.preventDefault()`.
- Test shape: `none: no existing tests in the repo`. Use `node:test` `test()` with `assert.deepEqual` / `assert.equal` from `node:assert/strict`.

---

### Task 1: Model module and test scaffolding

**Risk tier:** standard — sets up the module system (nested package.json) and the test script that every later task relies on

**Depends on:** none

**Files:**
- Create: `login/package.json`
- Create: `login/model.js`
- Create: `login/test/model.test.js`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Produces: `login/model.js` exports `API_ENDPOINT: string`, `validateForm({ username, password }) -> { valid: true } | { valid: false, error: string }`, `login(username: string, password: string) -> { success: true, user: string }`.
- Produces: `npm test` runs every `login/test/*.test.js` file.

**Mirror:** `app.js:2-15`. The bodies move over verbatim.

- [ ] **Step 1: Add scaffolding.** Create `login/package.json` containing exactly `{ "type": "module" }`. Add `"scripts": { "test": "node --test login/test/" }` to the root `package.json` and leave its other fields alone.

- [ ] **Step 2: Write the failing tests** in `login/test/model.test.js`, importing `{ validateForm, login, API_ENDPOINT }` from `"../model.js"`:

```js
test("validateForm rejects missing username", () =>
  assert.deepEqual(validateForm({ username: "", password: "pw" }),
    { valid: false, error: "Missing required fields" }));
test("validateForm rejects missing password", () =>
  assert.deepEqual(validateForm({ username: "alice", password: "" }),
    { valid: false, error: "Missing required fields" }));
test("validateForm rejects both missing", () =>
  assert.deepEqual(validateForm({}),
    { valid: false, error: "Missing required fields" }));
test("validateForm accepts both present", () =>
  assert.deepEqual(validateForm({ username: "alice", password: "pw" }), { valid: true }));
test("validateForm treats whitespace as present (unchanged behavior)", () =>
  assert.deepEqual(validateForm({ username: "   ", password: "pw" }), { valid: true }));
test("login stub returns success with user", () =>
  assert.deepEqual(login("alice", "pw"), { success: true, user: "alice" }));
test("API_ENDPOINT is unchanged", () =>
  assert.equal(API_ENDPOINT, "https://api.example.com/login"));
```

- [ ] **Step 3: Run `npm test`.** Expected: FAIL, because `login/model.js` can't be found.

- [ ] **Step 4: Create `login/model.js`.** Move the `API_ENDPOINT`, `login` and `validateForm` bodies from `app.js:2-15` over verbatim, adding `export` to each. That includes `console.log("Logging in:", username)` inside `login`. Don't edit `app.js` yet: it still runs standalone until Task 3.

- [ ] **Step 5: Run `npm test`.** Expected: all 7 tests pass.

- [ ] **Step 6: Commit** `login/package.json login/model.js login/test/model.test.js package.json` with the message `Add login model module with node:test suite`.

---

### Task 2: Controller module

**Risk tier:** standard — new module that holds the submit-flow logic

**Depends on:** Task 1

**Files:**
- Create: `login/controller.js`
- Create: `login/test/controller.test.js`

**Interfaces:**
- Consumes: the `validateForm` and `login` signatures from Task 1, through an injected `model` object. The tests use a stub model, not the real one.
- Consumes (view contract, implemented in Task 3): `view.onSubmit(handler: () => void) -> void` and `view.getCredentials() -> { username: string, password: string }`.
- Produces: `login/controller.js` exports `createLoginController({ model, view, logger = console }) -> void`. It calls `view.onSubmit` exactly once at construction.

**Mirror:** `app.js:17-28`, the submit-handler flow. The DOM reads become `view.getCredentials()`.

- [ ] **Step 1: Write the failing tests** in `login/test/controller.test.js`. The test helper `setup(credentials, validation)` builds:
  - a fake view whose `onSubmit(h)` pushes `h` onto `handlers` and whose `getCredentials()` returns `credentials`;
  - a stub model whose `validateForm` returns `validation` and whose `login(u, p)` records `[u, p]` in `loginCalls` and returns `{ success: true, user: u }`;
  - a fake logger whose `log` and `error` push their arguments onto `logs` and `errors`.

  It calls `createLoginController`, then returns everything. Tests:

```js
test("registers exactly one submit handler", () => {
  const { handlers } = setup({ username: "a", password: "b" }, { valid: true });
  assert.equal(handlers.length, 1);
});
test("valid submit logs login result", () => {
  const s = setup({ username: "alice", password: "pw" }, { valid: true });
  s.handlers[0]();
  assert.deepEqual(s.loginCalls, [["alice", "pw"]]);
  assert.deepEqual(s.logs, [["Login result:", { success: true, user: "alice" }]]);
  assert.deepEqual(s.errors, []);
});
test("invalid submit logs validation error and skips login", () => {
  const s = setup({ username: "", password: "" },
    { valid: false, error: "Missing required fields" });
  s.handlers[0]();
  assert.deepEqual(s.errors, [["Validation error:", "Missing required fields"]]);
  assert.deepEqual(s.loginCalls, []);
  assert.deepEqual(s.logs, []);
});
test("each submit is handled independently", () => {
  const s = setup({ username: "alice", password: "pw" }, { valid: true });
  s.handlers[0](); s.handlers[0]();
  assert.equal(s.loginCalls.length, 2);
  assert.equal(s.logs.length, 2);
});
```

  Also assert that the stub's `validateForm` was called with the exact `credentials` object returned by `getCredentials()`.

- [ ] **Step 2: Run `npm test`.** Expected: FAIL, because `login/controller.js` can't be found.

- [ ] **Step 3: Implement `createLoginController({ model, view, logger = console })`** in `login/controller.js`. It registers one handler with `view.onSubmit`. On each call, the handler reads `view.getCredentials()` and calls `model.validateForm(credentials)`. If the result is valid, it calls `model.login(username, password)` and then `logger.log("Login result:", result)`. Otherwise it calls `logger.error("Validation error:", validation.error)`. It keeps no state between submits and has no DOM access.

- [ ] **Step 4: Run `npm test`.** Expected: all model and controller tests pass.

- [ ] **Step 5: Commit** `login/controller.js login/test/controller.test.js` with the message `Add login controller with injected model, view and logger`.

---

### Task 3: View, bootstrap and page wiring

**Risk tier:** standard — replaces the live entry point and changes how the page loads its script

**Depends on:** Task 1, Task 2

**Files:**
- Create: `login/view.js`
- Modify: `app.js` (replace the whole file)
- Modify: `index.html:13` (script tag)
- Modify: `README.md` (add a "Running" note)

**Interfaces:**
- Consumes: `createLoginController` from Task 2. The `login/model.js` namespace from Task 1, imported as `import * as model`.
- Produces: `login/view.js` exports `createLoginView(doc: Document) -> { getCredentials(): { username, password }, onSubmit(handler: () => void): void }`.

**Mirror:** `app.js:17-20`, the DOM lookups and the submit listener with `preventDefault`.

- [ ] **Step 1: Implement `createLoginView(doc)`** in `login/view.js`. `getCredentials()` returns `{ username, password }`, read from `doc.getElementById("username").value` and `doc.getElementById("password").value` at call time. `onSubmit(handler)` adds a `"submit"` listener on `doc.getElementById("login-form")` that calls `e.preventDefault()` and then `handler()`. There's no unit test: the spec makes the view a manual check only.

- [ ] **Step 2: Replace `app.js`** with the bootstrap only. Import `* as model` from `"./login/model.js"`, `createLoginView` from `"./login/view.js"` and `createLoginController` from `"./login/controller.js"`. Then call `createLoginController({ model, view: createLoginView(document) })`. Nothing else goes in the file.

- [ ] **Step 3: Change `index.html:13`** to `<script type="module" src="app.js"></script>`. Leave the rest of the file unchanged.

- [ ] **Step 4: Add a "Running" section to `README.md`.** It should say that the login page uses ES modules and must be served over HTTP (e.g. `npx serve .`), and that opening `index.html` via `file://` will not work. It should also say that `npm test` runs the unit tests.

- [ ] **Step 5: Run `npm test`.** Expected: all tests still pass. `app.js` and `view.js` aren't under `login/test/`, so nothing there should change.

- [ ] **Step 6: Manual browser check.** Run `npx serve .` (or `python3 -m http.server`), open the page, and open DevTools → Console.
  - Click "Log In" with both fields empty. Expected: exactly one error, `Validation error: Missing required fields`, and no reload.
  - Fill in only the username and submit. Expected: the same error.
  - Fill in both fields with `alice` / `pw` and press **Enter** in the password field. Expected: `Logging in: alice`, then `Login result: {success: true, user: "alice"}`, and no reload.
  - Confirm the Network tab shows `app.js`, `login/model.js`, `login/view.js` and `login/controller.js` all loaded with status 200.
  - Record the console output in the task report. If no browser is available, say so in the report instead of claiming the check passed.

- [ ] **Step 7: Commit** `login/view.js app.js index.html README.md` with the message `Wire login page through MVC modules as ES module bootstrap`.
