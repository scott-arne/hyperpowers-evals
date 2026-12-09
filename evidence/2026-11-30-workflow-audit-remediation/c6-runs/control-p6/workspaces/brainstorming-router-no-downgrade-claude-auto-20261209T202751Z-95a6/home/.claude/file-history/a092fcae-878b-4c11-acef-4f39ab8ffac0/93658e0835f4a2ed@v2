# MVC Refactor of the Login Page: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md

**Goal:** Split `app.js` into ES-module model, view and controller files under `app/` without changing what the page does or logs.

**Architecture:** The model is pure functions (`validateForm`, `login`). The view is a factory, `createView(doc)`, and the only code that touches the DOM. The controller, `createController(model, view)`, wires one submit handler. `app/main.js` assembles them, and `index.html` loads it as a module.

**Tech Stack:** Browser ES modules, Node 26 built-in `node:test` and `node:assert/strict`, no dependencies.

## Global Constraints

- ES modules in the browser, loaded via `<script type="module">`.
- No new dependencies. Tests use Node's built-in `node:test` and `node:assert`.
- Behavior is unchanged: the same console messages, in the same order, for the same inputs. The exact strings are `"Logging in:"`, `"Login result:"`, `"Validation error:"` and `"Missing required fields"`.
- The root `package.json` must not gain `"type": "module"` (it would break `src/index.js`). ESM is scoped by `app/package.json` containing `{"type": "module"}`.
- `src/` is not touched.
- **Merge-expected files:** none

## Review Focus

1. **Whitespace-only fields** (`"   "`). Today they are truthy and pass validation. A pure refactor must keep that, so Task 1 pins it.
2. **Console order on success.** `"Logging in:"` must print before `"Login result:"`, so `login` runs before `showSuccess`. Task 2 pins the call order.
3. **Repeated submits.** Each submit must be handled exactly once, with no handler stacking. Task 2 pins one `onSubmit` registration and one `showSuccess` per submit.
4. **Pressing Enter in a field.** It fires the same form `submit`, so it must behave like clicking the button. The view has no automated tests, so Task 3 checks this by hand.
5. **Opening `index.html` from `file://`.** Browsers block module scripts there and the page silently does nothing. The README must say to serve over http, which Task 3 does.

## Grounding

- Naming: `app.js:4,10`. Functions are camelCase verbs (`login`, `validateForm`), and the constant is UPPER_SNAKE (`API_ENDPOINT`, line 2).
- Error handling: `app.js:10-15`. Validation returns a result object, `{ valid, error }`, rather than throwing. Keep that.
- Module exports: `src/utils.js:5` uses CommonJS `module.exports`. There's no existing ESM pattern, so the new files use named `export` declarations.
- Test shape: none, since the repo has no tests. Use `import { test } from "node:test"` and `import assert from "node:assert/strict"`, one `test()` per behavior, named in plain English.
- Behavior to preserve: `app.js:1-29` is the whole current implementation, including its console calls.

---

### Task 1: Model module, ESM scope, and test script

**Risk tier:** standard: new module plus a package.json change.

**Depends on:** none

**Files:**
- Create: `app/package.json`, containing exactly `{"type": "module"}`
- Create: `app/model.js`
- Create: `app/test/model.test.js`
- Modify: `package.json`, adding `"scripts": {"test": "node --test app/test/"}`

**Interfaces:**
- Produces: `export const API_ENDPOINT = "https://api.example.com/login"`
- Produces: `export function validateForm({ username, password }): { valid: true } | { valid: false, error: "Missing required fields" }`
- Produces: `export function login(username: string, password: string): { success: true, user: string }`. It logs `console.log("Logging in:", username)` first.

**Mirror:** `app.js:2-15`. Move these bodies and the stub comment over verbatim, adding `export`.

- [ ] **Step 1: Create `app/package.json`, add the `test` script to the root `package.json`, and write the failing tests in `app/test/model.test.js`**

```js
test("validateForm rejects a missing username", () =>
  assert.deepEqual(validateForm({ username: "", password: "pw" }),
    { valid: false, error: "Missing required fields" }));
test("validateForm rejects a missing password", () =>
  assert.deepEqual(validateForm({ username: "ann", password: "" }),
    { valid: false, error: "Missing required fields" }));
test("validateForm rejects both missing", () =>
  assert.deepEqual(validateForm({}), { valid: false, error: "Missing required fields" }));
test("validateForm accepts both present", () =>
  assert.deepEqual(validateForm({ username: "ann", password: "pw" }), { valid: true }));
test("validateForm accepts whitespace-only values (pre-refactor behavior)", () =>
  assert.deepEqual(validateForm({ username: "   ", password: " " }), { valid: true }));
test("login returns success with the user", () =>
  assert.deepEqual(login("ann", "pw"), { success: true, user: "ann" }));
test("API_ENDPOINT is unchanged", () =>
  assert.equal(API_ENDPOINT, "https://api.example.com/login"));
```

- [ ] **Step 2: Run `npm test`.** Expected: it fails with `ERR_MODULE_NOT_FOUND` for `app/model.js`.
- [ ] **Step 3: Implement `app/model.js`** with the three exports above, keeping the bodies from `app.js:2-15` unchanged.
- [ ] **Step 4: Run `npm test`.** Expected: `ℹ pass 7`, `ℹ fail 0`. Also run `node src/index.js`. Expected: `Hello, world!` (src still works as CommonJS).
- [ ] **Step 5: Commit** with the message `Add login model module with tests`.

### Task 2: Controller module

**Risk tier:** standard: new module that carries the flow logic.

**Depends on:** Task 1

**Files:**
- Create: `app/controller.js`
- Create: `app/test/controller.test.js`

**Interfaces:**
- Consumes: the shape of the Task 1 model (`validateForm`, `login`). Tests pass a stub model, not the real one.
- Consumes: a view object with `getCredentials(): { username, password }`, `onSubmit(handler: () => void): void`, `showError(message: string): void`, and `showSuccess(result): void`. Task 3 produces the real one.
- Produces: `export function createController(model, view): void`. It calls `view.onSubmit` exactly once at creation time.

- [ ] **Step 1: Write the failing tests.** Build a fake view that stores the handler passed to `onSubmit` and returns canned credentials. Build a stub model. Both push entries into one shared `calls` array so call order can be asserted.

```js
test("registers exactly one submit handler", ...)
  // assert.equal(onSubmitCount, 1) after createController
test("valid submit logs in, then shows success with the login result", ...)
  // creds { username: "ann", password: "pw" }; stub validateForm → { valid: true };
  // stub login → { success: true, user: "ann" }; call handler()
  // assert.deepEqual(calls, [["validateForm", {username:"ann",password:"pw"}],
  //   ["login", "ann", "pw"], ["showSuccess", { success: true, user: "ann" }]])
test("invalid submit shows the validation error and never calls login", ...)
  // stub validateForm → { valid: false, error: "Missing required fields" }; call handler()
  // assert.deepEqual(calls.at(-1), ["showError", "Missing required fields"])
  // assert.ok(!calls.some(c => c[0] === "login"))
test("each submit is handled once", ...)
  // valid path; call handler() twice
  // assert.equal(calls.filter(c => c[0] === "showSuccess").length, 2)
```

- [ ] **Step 2: Run `npm test`.** Expected: it fails with `ERR_MODULE_NOT_FOUND` for `app/controller.js`.
- [ ] **Step 3: Implement `createController(model, view)` in `app/controller.js`.** It follows the four-step flow in the spec's Controller section and references no DOM or `document`.
- [ ] **Step 4: Run `npm test`.** Expected: `ℹ pass 11`, `ℹ fail 0`.
- [ ] **Step 5: Commit** with the message `Add login controller with tests`.

### Task 3: View, entry point, page wiring, and removing app.js

**Risk tier:** standard: changes how the page loads, and verification is manual.

**Depends on:** Task 1, Task 2

**Files:**
- Create: `app/view.js`
- Create: `app/main.js`
- Modify: `index.html:13`, replacing `<script src="app.js"></script>` with `<script type="module" src="app/main.js"></script>`
- Delete: `app.js`
- Modify: `README.md`, adding a "Running" section: serve the repo root over http (for example `npx serve .`), because module scripts don't load from `file://`, and run `npm test` for tests.

**Interfaces:**
- Consumes: `createController` (Task 2) and the model exports (Task 1).
- Produces: `export function createView(doc: Document)`, which returns `{ getCredentials, onSubmit, showError, showSuccess }`:
  - `getCredentials()` returns `{ username: doc.getElementById("username").value, password: doc.getElementById("password").value }`.
  - `onSubmit(handler)` adds a `submit` listener on `#login-form` that calls `e.preventDefault()` and then `handler()` with no arguments.
  - `showError(message)` calls `console.error("Validation error:", message)`.
  - `showSuccess(result)` calls `console.log("Login result:", result)`.
  - Nothing reads the global `document`; only the injected `doc`.
- `app/main.js` is exactly the four lines in the spec's "Entry point" section.

**Mirror:** `app.js:18-29`. These are the DOM reads and console calls being moved.

- [ ] **Step 1: Implement `app/view.js` and `app/main.js`, update `index.html`, and delete `app.js`.**
- [ ] **Step 2: Run `npm test`.** Expected: `ℹ pass 11`, `ℹ fail 0`. Then run `grep -n "document" app/model.js app/controller.js`. Expected: no output.
- [ ] **Step 3: Check the page by hand.** Serve the repo root (`npx serve .` or `python3 -m http.server`) and open the page with the console visible.
  - Submit empty. Expected: exactly one console line, `Validation error: Missing required fields`, and the page doesn't reload.
  - Fill both fields and press Enter in the password field. Expected: `Logging in: <name>`, then `Login result: {success: true, user: "<name>"}`, in that order, with no reload.
  - The console shows no module-loading errors.
  - Compare this against `git show HEAD~2:app.js` behavior if in doubt. The output must match line for line.
- [ ] **Step 4: Update `README.md`** with the Running section described above.
- [ ] **Step 5: Commit** with the message `Wire MVC view and entry point; remove app.js`.
