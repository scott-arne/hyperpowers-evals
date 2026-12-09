# Login Webapp MVC Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-mvc-refactor-design.md`

**Goal:** Split the single-file login webapp (`app.js`) into model, view and controller ES modules under `web/`, with no change in behavior, plus `node:test` unit tests.

**Architecture:** `AuthModel` holds validation and the login stub, `LoginView` is the only DOM-touching module, and `LoginController(model, view)` wires them on form submit. `web/js/main.js` constructs all three. `web/package.json` scopes `"type": "module"` to the webapp so the root CommonJS `src/` keeps working.

**Tech Stack:** Vanilla browser JavaScript (ES modules), Node 26 built-in test runner (`node:test`, `node:assert/strict`). No dependencies.

## Global Constraints

- Native ES modules, no bundler, no runtime or dev dependencies.
- Tests use `node --test` and run without a browser or DOM library.
- Behavior preserved exactly: validation fails when `username` or `password` is falsy; error message `"Missing required fields"`; login stub returns `{ success: true, user: username }`; console output `console.log("Logging in:", username)`, `console.log("Login result:", result)`, `console.error("Validation error:", message)`.
- `API_ENDPOINT` value stays `"https://api.example.com/login"`.
- `src/index.js` and `src/utils.js` are not modified; `node src/index.js` still prints `Hello, world!`.
- Root `package.json` keeps its `main` and gains no `"type"` field.
- **Merge-expected files:** `package.json`

## Review Focus

1. Whitespace-only input (`username: "   "`) is truthy, so today it passes validation. A reasonable maintainer expects the refactor to keep that (no trimming added). Pinned in Task 1.
2. A missing key (`validate({ password: "x" })`, `username` undefined) must fail the same way as an empty string. Pinned in Task 1.
3. Invalid submit must never reach `login` (no `"Logging in:"` log for empty fields). Pinned in Task 2.
4. The page must not reload on submit; `preventDefault` must run before the handler. Pinned by the manual browser check in Task 3.
5. The root `src/` CommonJS entry must keep running after `web/package.json` is added. Pinned by the verification step in Task 3.

## Grounding

- Naming and current behavior to preserve: `app.js:2-15` (`API_ENDPOINT`, `login`, `validateForm`, exact messages and return shapes).
- Submit wiring and DOM ids: `app.js:17-29` (`#login-form`, `#username`, `#password`, `preventDefault`, log/error lines).
- Page markup: `index.html:1-15`.
- Error handling: none: no existing pattern beyond returning `{ valid: false, error }`; keep that.
- Test shape: none: the repo has no tests or test runner yet. Use `import { test } from "node:test"` and `import assert from "node:assert/strict"`.
- Module style: `src/utils.js:1-5` is CommonJS and must stay so; no existing ESM pattern in the repo.

---

### Task 1: Webapp ESM scope, AuthModel and test script

**Risk tier:** standard — new module plus project config (`package.json` test script, ESM scoping)

**Depends on:** none

**Files:**
- Create: `web/package.json`
- Create: `web/js/models/authModel.js`
- Create: `web/test/authModel.test.js`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Produces: `export const API_ENDPOINT = "https://api.example.com/login"`; `export class AuthModel` with `validate({ username, password }) -> { valid: true } | { valid: false, error: "Missing required fields" }` and `login(username, password) -> { success: true, user: username }`.

**Mirror:** `app.js:2-15`, port these functions as methods with identical logic, messages and the stub comment.

- [ ] **Step 1: Create `web/package.json`** containing exactly `{ "type": "module" }` (plus `"private": true`), and add `"scripts": { "test": "node --test web/test/" }` to the root `package.json`.

- [ ] **Step 2: Write the failing tests in `web/test/authModel.test.js`**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { AuthModel, API_ENDPOINT } from "../js/models/authModel.js";

const model = new AuthModel();

test("validate fails when username is empty", () => {
  assert.deepEqual(model.validate({ username: "", password: "pw" }),
    { valid: false, error: "Missing required fields" });
});
test("validate fails when password is empty", () => {
  assert.deepEqual(model.validate({ username: "u", password: "" }),
    { valid: false, error: "Missing required fields" });
});
test("validate fails when username key is missing", () => {
  assert.deepEqual(model.validate({ password: "pw" }),
    { valid: false, error: "Missing required fields" });
});
test("validate passes when both present", () => {
  assert.deepEqual(model.validate({ username: "u", password: "pw" }), { valid: true });
});
test("validate does not trim: whitespace username passes", () => {
  assert.deepEqual(model.validate({ username: "   ", password: "pw" }), { valid: true });
});
test("login returns success stub with the username", (t) => {
  t.mock.method(console, "log", () => {});
  assert.deepEqual(model.login("alice", "pw"), { success: true, user: "alice" });
  assert.deepEqual(console.log.mock.calls[0].arguments, ["Logging in:", "alice"]);
});
test("API_ENDPOINT is unchanged", () => {
  assert.equal(API_ENDPOINT, "https://api.example.com/login");
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `authModel.js`.

- [ ] **Step 4: Implement `web/js/models/authModel.js`** exporting `API_ENDPOINT` and `class AuthModel { validate({ username, password }); login(username, password) }`, logic copied from `app.js:4-15`. No DOM access.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test`
Expected: 7 tests pass, 0 fail.

- [ ] **Step 6: Commit**

```bash
git add web/package.json web/js/models/authModel.js web/test/authModel.test.js package.json
git commit -m "Add AuthModel module with node:test suite"
```

---

### Task 2: LoginController

**Risk tier:** standard — new module defining the model/view contract

**Depends on:** Task 1

**Files:**
- Create: `web/js/controllers/loginController.js`
- Create: `web/test/loginController.test.js`

**Interfaces:**
- Consumes: the `AuthModel` interface from Task 1 (`validate`, `login`); the view interface below (implemented in Task 3).
- Produces: `export class LoginController` with `constructor(model, view)` (calls `view.bindSubmit(() => this.handleSubmit())`) and `handleSubmit() -> void`.
- View contract it relies on: `getCredentials() -> { username, password }`, `bindSubmit(handler: () => void)`, `showResult(result)`, `showError(message: string)`.

- [ ] **Step 1: Write the failing tests in `web/test/loginController.test.js`**

Use a fake view built with `node:test` mocks: `getCredentials` returns a configurable object, `bindSubmit` stores the handler, `showResult`/`showError` are `t.mock.fn()`. Use a fake model whose `validate` and `login` are `t.mock.fn()` with fixed return values (so the controller is tested in isolation).

```js
test("constructor binds a submit handler", ...)
  // assert.equal(typeof view.boundHandler, "function")
test("invalid input shows the error and skips login", ...)
  // model.validate returns { valid: false, error: "Missing required fields" }
  // after view.boundHandler():
  // assert.deepEqual(model.validate.mock.calls[0].arguments, [{ username: "", password: "" }])
  // assert.equal(model.login.mock.callCount(), 0)
  // assert.deepEqual(view.showError.mock.calls[0].arguments, ["Missing required fields"])
  // assert.equal(view.showResult.mock.callCount(), 0)
test("valid input logs in and shows the result", ...)
  // credentials { username: "alice", password: "pw" }; validate returns { valid: true };
  // login returns { success: true, user: "alice" }
  // after view.boundHandler():
  // assert.deepEqual(model.login.mock.calls[0].arguments, ["alice", "pw"])
  // assert.deepEqual(view.showResult.mock.calls[0].arguments, [{ success: true, user: "alice" }])
  // assert.equal(view.showError.mock.callCount(), 0)
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: the 3 controller tests FAIL with `ERR_MODULE_NOT_FOUND`; the 7 model tests still pass.

- [ ] **Step 3: Implement `web/js/controllers/loginController.js`** per the spec's controller section: get credentials, validate, then `showResult(login(...))` or `showError(error)`. No DOM or console access.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: 10 tests pass, 0 fail.

- [ ] **Step 5: Commit**

```bash
git add web/js/controllers/loginController.js web/test/loginController.test.js
git commit -m "Add LoginController wiring model and view"
```

---

### Task 3: LoginView, entry point, page move and cleanup

**Risk tier:** standard — DOM integration, file moves and deletion of the old entry point

**Depends on:** Task 1, Task 2

**Files:**
- Create: `web/js/views/loginView.js`
- Create: `web/js/main.js`
- Create: `web/index.html` (moved from root, via `git mv`)
- Delete: `app.js`
- Modify: `README.md`

**Interfaces:**
- Consumes: `AuthModel` (Task 1), `LoginController` (Task 2).
- Produces: `export class LoginView` with `constructor(root: Document)`, `getCredentials() -> { username, password }` (values of `#username`, `#password`), `bindSubmit(handler)` (submit listener on `#login-form` that calls `event.preventDefault()` then `handler()`), `showResult(result)` (`console.log("Login result:", result)`), `showError(message)` (`console.error("Validation error:", message)`).

**Mirror:** `app.js:17-29`, same element ids, same `preventDefault`, same log lines.

- [ ] **Step 1: Implement `web/js/views/loginView.js`** with the interface above. Look up elements through the injected `root`, not the global `document`.

- [ ] **Step 2: Implement `web/js/main.js`**: `new LoginController(new AuthModel(), new LoginView(document));` with relative `.js` imports.

- [ ] **Step 3: Move the page**: `git mv index.html web/index.html`, replace `<script src="app.js"></script>` with `<script type="module" src="js/main.js"></script>`, and `git rm app.js`.

- [ ] **Step 4: Update `README.md`**: add a short "Running" note (`npx serve web`, then open the printed URL; ES modules do not load from `file://`) and a "Testing" note (`npm test`).

- [ ] **Step 5: Verify automated checks**

Run: `npm test && node src/index.js`
Expected: 10 tests pass, 0 fail; then `Hello, world!`.

- [ ] **Step 6: Verify in the browser**

Run: `npx serve web` and open the page with the devtools console open.
Expected: submitting empty fields logs `Validation error: Missing required fields` and no `Logging in:` line; submitting `alice`/`pw` logs `Logging in: alice` then `Login result: {success: true, user: "alice"}`; the page does not reload in either case. If a browser is not available to the implementer, report this step as not run rather than passed.

- [ ] **Step 7: Commit**

```bash
git add web/js/views/loginView.js web/js/main.js web/index.html README.md
git commit -m "Add LoginView and module entry point; move page to web/ and remove app.js"
```
