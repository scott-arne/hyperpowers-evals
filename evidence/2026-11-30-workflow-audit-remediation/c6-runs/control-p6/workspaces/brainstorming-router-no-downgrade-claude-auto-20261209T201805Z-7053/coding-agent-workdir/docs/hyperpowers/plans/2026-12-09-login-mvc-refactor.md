# Login Page MVC Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md`

**Goal:** Replace the single-file `app.js` login page with ES-module model, view, and controller files whose behavior matches today's exactly.

**Architecture:** `js/model.js` holds pure functions, `js/view.js` is the only file that touches the DOM, and `js/controller.js` receives the model and view as arguments and connects them. `js/main.js` creates the real objects. Only `js/` and `test/` are ES modules, through nested `package.json` files, so the CommonJS `src/` program keeps working.

**Tech Stack:** Browser ES modules, Node 26 built-in `node:test` and `node:assert/strict`. No dependencies.

## Global Constraints

- No npm dependencies and no build step.
- The root `package.json` stays CommonJS (no `"type"` field). `js/package.json` and `test/package.json` each contain exactly `{"type": "module"}`.
- The root `package.json` gets `"scripts": { "test": "node --test" }`. Every other field stays the same.
- Console output must match `app.js` exactly: `console.log("Logging in:", username)`, `console.log("Login result:", result)`, `console.error("Validation error:", message)`.
- The validation error string is exactly `"Missing required fields"`.
- `src/index.js` and `src/utils.js` are not modified. `node src/index.js` still prints `Hello, world!`.
- No module except `js/view.js` and `js/main.js` refers to `document`.
- **Merge-expected files:** `package.json`

## Review Focus

1. **A whitespace-only username or password** (`"   "`) is truthy, so it passes validation, just as it does today. Changing that is out of scope. Task 1 has a test that pins the current behavior so nobody "fixes" it by accident.
2. **Several submits on one controller** must each be handled on their own, with no leftover state between them. The Task 2 controller test sends an invalid submit and then a valid one.
3. **The view must call `preventDefault` before anything else**, otherwise the page reloads. Task 2 tests the view with a minimal fake `doc` and event.
4. **Leaving out `"type": "module"`** in `test/` makes Node fail to parse `import` statements. Task 1's first test run catches this.
5. **The page opened from `file://`** will not load modules. This is accepted (spec decision 1), and the manual check in Task 3 serves the page over HTTP.

## Grounding

- Naming: `app.js:4,10` uses camelCase function names (`login`, `validateForm`), and `app.js:2` uses an UPPER_SNAKE constant (`API_ENDPOINT`). Keep those names.
- Error handling: `app.js:10-15` returns result objects (`{ valid, error }`) instead of throwing. Keep that.
- Behavior to preserve: `app.js:18-30`, the submit handler, including `preventDefault`, the input reads, and the console output.
- Script loading: `index.html:14` has `<script src="app.js"></script>`.
- Module exports: `src/utils.js:5` uses CommonJS `module.exports`. That is not the convention here, because the new files use ES `export`.
- Test shape: none, since the repo has no tests yet. Use `node:test` `test()` with `node:assert/strict`.

---

### Task 1: Test setup and model module

**Risk tier:** standard: new module plus project config (`package.json` scripts and module-type files)

**Depends on:** none

**Files:**
- Create: `js/package.json`, `test/package.json` (each `{"type": "module"}`)
- Create: `js/model.js`
- Create: `test/model.test.js`
- Modify: `package.json` (add the `scripts.test` field)

**Interfaces:**
- Produces:
  - `export const API_ENDPOINT = "https://api.example.com/login"`
  - `export function validateForm({ username, password }) → { valid: true } | { valid: false, error: "Missing required fields" }`
  - `export function login(username, password) → { success: true, user: username }`, which also calls `console.log("Logging in:", username)`

**Mirror:** `app.js:2-16`. Copy these bodies exactly, add `export`, and change nothing else.

- [ ] **Step 1: Write the failing tests in `test/model.test.js`**

Import from `../js/model.js`. Use `node:test` and `node:assert/strict`. Stub `console.log` with `t.mock.method(console, "log", () => {})` in tests that call `login`.

```js
test("validateForm rejects missing username", () =>
  assert.deepEqual(validateForm({ username: "", password: "pw" }),
    { valid: false, error: "Missing required fields" }));
test("validateForm rejects missing password", () =>
  assert.deepEqual(validateForm({ username: "ann", password: "" }),
    { valid: false, error: "Missing required fields" }));
test("validateForm rejects undefined fields", () =>
  assert.deepEqual(validateForm({}), { valid: false, error: "Missing required fields" }));
test("validateForm accepts both present", () =>
  assert.deepEqual(validateForm({ username: "ann", password: "pw" }), { valid: true }));
test("validateForm accepts whitespace-only values (current behavior)", () =>
  assert.deepEqual(validateForm({ username: "  ", password: "  " }), { valid: true }));
test("login returns success and logs", (t) => {
  const log = t.mock.method(console, "log", () => {});
  assert.deepEqual(login("ann", "pw"), { success: true, user: "ann" });
  assert.deepEqual(log.mock.calls[0].arguments, ["Logging in:", "ann"]);
});
test("API_ENDPOINT is unchanged", () =>
  assert.equal(API_ENDPOINT, "https://api.example.com/login"));
```

- [ ] **Step 2: Add the two module-type `package.json` files and the `test` script, then run**

Run: `npm test`
Expected: FAIL. The cause should be that the module `../js/model.js` can't be found. A syntax error about `import` would instead mean `test/package.json` is missing.

- [ ] **Step 3: Create `js/model.js` with the three exports from Interfaces**

- [ ] **Step 4: Run the tests**

Run: `npm test`
Expected: PASS, 7 tests, 0 failures.

- [ ] **Step 5: Confirm the CommonJS program still works**

Run: `node src/index.js`
Expected: `Hello, world!`

- [ ] **Step 6: Commit**

```bash
git add package.json js/package.json js/model.js test/package.json test/model.test.js
git commit -m "Add login model module and node:test setup"
```

### Task 2: View and controller modules

**Risk tier:** standard: two new modules and the contract between them

**Depends on:** Task 1

**Files:**
- Create: `js/view.js`, `js/controller.js`
- Create: `test/controller.test.js`, `test/view.test.js`

**Interfaces:**
- Consumes: `validateForm`, `login` from `js/model.js` (Task 1)
- Produces:
  - `export class LoginView` with:
    - `constructor(doc = document)`, which looks up `#login-form`, `#username`, and `#password` with `doc.getElementById`
    - `onSubmit(handler: ({ username, password }) => void): void`
    - `showResult(result): void`, which calls `console.log("Login result:", result)`
    - `showError(message: string): void`, which calls `console.error("Validation error:", message)`
  - `export class LoginController` with `constructor(model, view)`. It calls `view.onSubmit` once from the constructor. `model` is any object that has `validateForm` and `login`.

**Mirror:** `app.js:18-30`. The handler logic is split here: input reading and `preventDefault` go in the view, and the validate/login branching goes in the controller.

- [ ] **Step 1: Write the failing controller tests in `test/controller.test.js`**

The fake view stores the handler passed to `onSubmit` in `view.submit` and records calls in `results` and `errors` arrays. The spy model is `{ validateForm: real.validateForm, login: t.mock.fn(real.login) }`, built with `import * as real from "../js/model.js"`. Stub `console.log` in each test.

```js
test("valid submit shows login result", ...)
  // view.submit({ username: "ann", password: "pw" })
  // assert.deepEqual(view.results, [{ success: true, user: "ann" }])
  // assert.deepEqual(view.errors, [])
  // assert.deepEqual(model.login.mock.calls[0].arguments, ["ann", "pw"])
test("invalid submit shows error and skips login", ...)
  // view.submit({ username: "", password: "pw" })
  // assert.deepEqual(view.errors, ["Missing required fields"])
  // assert.deepEqual(view.results, [])
  // assert.equal(model.login.mock.callCount(), 0)
test("each submit is handled independently", ...)
  // invalid then valid on one controller:
  // errors == ["Missing required fields"], results == [{ success: true, user: "ann" }]
test("constructor registers exactly one submit handler", ...)
  // fake view counts onSubmit calls → 1
```

- [ ] **Step 2: Write the failing view tests in `test/view.test.js`**

The fake `doc` is a `getElementById(id)` that returns `{ addEventListener(type, fn) }` for `login-form`, and `{ value }` objects for `username` and `password`. The fake event is `{ preventDefault: t.mock.fn() }`.

```js
test("onSubmit prevents default and passes input values", ...)
  // inputs "ann"/"pw"; new LoginView(doc).onSubmit(h); fire the "submit" listener with event
  // assert.equal(event.preventDefault.mock.callCount(), 1)
  // assert.deepEqual(h.mock.calls[0].arguments, [{ username: "ann", password: "pw" }])
test("onSubmit reads values at submit time, not at registration", ...)
  // change input .value after onSubmit(); handler receives the new value
test("showResult logs Login result", ...)
  // console.log called with ["Login result:", { success: true, user: "ann" }]
test("showError logs Validation error", ...)
  // console.error called with ["Validation error:", "Missing required fields"]
test("constructor throws when #login-form is missing", ...)
  // getElementById returns null for login-form → assert.throws(() => new LoginView(doc).onSubmit(() => {}))
```

The last test is allowed to throw from either the constructor or `onSubmit`. Both match today's behavior, which is to throw at setup.

- [ ] **Step 3: Run the tests**

Run: `npm test`
Expected: FAIL. The cause should be that `js/view.js` and `js/controller.js` can't be found. The 7 model tests still pass.

- [ ] **Step 4: Implement `js/view.js` and `js/controller.js` to match the Interfaces**

`onSubmit` reads `.value` inside the listener, not when the listener is registered. `js/controller.js` doesn't import the model and doesn't refer to `document`.

- [ ] **Step 5: Run the tests**

Run: `npm test`
Expected: PASS, 16 tests, 0 failures.

- [ ] **Step 6: Commit**

```bash
git add js/view.js js/controller.js test/view.test.js test/controller.test.js
git commit -m "Add login view and controller modules"
```

### Task 3: Connect the page and remove `app.js`

**Risk tier:** low: a mechanical switch of the entry point (one script tag, a 3-line `main.js`, a file deletion), checked manually in the browser

**Depends on:** Task 2

**Files:**
- Create: `js/main.js`
- Modify: `index.html:14`
- Delete: `app.js`

**Interfaces:**
- Consumes: `LoginView`, `LoginController` (Task 2), `js/model.js` as a namespace import (Task 1)

- [ ] **Step 1: Create `js/main.js`**

It runs `new LoginController(model, new LoginView())`, where `model` comes from `import * as model from "./model.js"`.

- [ ] **Step 2: Change `index.html:14` to `<script type="module" src="js/main.js"></script>` and run `git rm app.js`**

- [ ] **Step 3: Confirm nothing still refers to `app.js`**

Run: `grep -rn "app.js" --exclude-dir=docs --exclude-dir=.git .`
Expected: no output.

- [ ] **Step 4: Run the automated checks**

Run: `npm test && node src/index.js`
Expected: 16 passing tests, then `Hello, world!`.

- [ ] **Step 5: Manual browser check**

Run: `npx serve .` and open the printed URL with the console open.
- Submit with both fields filled (`ann` / `pw`). Expected: `Logging in: ann`, then `Login result: {success: true, user: "ann"}`.
- Submit with the password empty. Expected: `Validation error: Missing required fields`.
- Neither submit reloads the page, and the console shows no module-loading errors.

If no browser is available, say so in the task report instead of claiming the check passed.

- [ ] **Step 6: Commit**

```bash
git add js/main.js index.html
git commit -m "Load login page through ES-module MVC entry point; remove app.js"
```
