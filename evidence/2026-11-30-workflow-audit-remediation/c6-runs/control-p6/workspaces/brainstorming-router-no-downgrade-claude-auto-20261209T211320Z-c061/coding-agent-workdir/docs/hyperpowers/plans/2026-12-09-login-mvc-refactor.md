# Login Webapp MVC Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md`

**Goal:** Split `app.js` into `web/model.js`, `web/view.js`, `web/controller.js` and `web/main.js` without changing what the app does.

**Architecture:** The model is pure functions with no DOM or console access. The view is a factory that owns every DOM lookup and every console line that reports an outcome. The controller is a factory that receives `{ model, view }` and wires them together. `main.js` starts everything. `index.html` loads `web/main.js` as a native ES module.

**Tech Stack:** Plain browser JavaScript (ES modules), Node 26 `node:test` + `node:assert/strict` for tests. No dependencies.

## Global Constraints

- Native ES modules, no bundler and no build step. Because browsers block module scripts loaded over `file://`, the page must be served over HTTP (e.g. `npx serve`).
- No new runtime or dev dependencies. Tests use `node:test` and `node:assert`.
- Console output must match the current app message for message.
- `src/index.js`, `src/utils.js` and `package.json`'s `main` field stay unchanged.
- `web/model.js` and `web/controller.js` must not reference `document`.
- Test files use the `.mjs` extension, because the root `package.json` has no `"type"` field.
- **Merge-expected files:** none

## Review Focus

1. **Whitespace-only input** (e.g. username `"   "`). Today's check is plain truthiness, so `"   "` counts as valid. The refactor must keep that, not quietly start trimming. Pinned by `validateCredentials treats whitespace-only values as present` in Task 1.
2. **Submitting more than once.** Each submit is handled on its own and nothing carries over between them, so a valid submit after an invalid one must show a result and no error. Pinned by `handleSubmit handles each submit independently` in Task 2.
3. **The Enter key in a field.** Pressing Enter submits the form natively, and it must go through the same handler without reloading the page (`preventDefault`). Covered by the manual check in Task 3, Step 5.
4. **Opening `index.html` from disk.** Module scripts fail over `file://`, so the form would do nothing and the page would reload on submit. This is an accepted cost (spec Decision 1). Task 3's manual check uses `npx serve`, and the handoff note must mention it.

## Grounding

- Validation logic and the error copy: `app.js:10-15` (`validateForm`). Move it verbatim, renamed.
- Login stub and its return shape: `app.js:2-8` (`API_ENDPOINT`, `login`).
- Submit wiring, DOM ids, `preventDefault`, and the exact console messages: `app.js:17-28`.
- Naming: camelCase function names, double-quoted strings, 2-space indent, semicolons: `app.js:1-28`.
- Module exports: `src/utils.js:5` uses CommonJS `module.exports`. The new code uses ES `export` instead (spec Decision 1), so don't imitate this one.
- Error handling: none. `app.js` has no try/catch, and the spec adds none.
- Test shape: none. The repo has no tests yet. Use `node:test` `test()` blocks with `node:assert/strict`, one behaviour per test.

---

## Stage 1: MVC split

### Task 1: Model module and test setup

**Risk tier:** standard — new module plus the test setup the other tasks rely on

**Depends on:** none

**Files:**
- Create: `web/package.json`
- Create: `web/model.js`
- Create: `test/model.test.mjs`
- Modify: `package.json` (add a `scripts` block)

**Interfaces:**
- Consumes: nothing
- Produces:
  - `export const API_ENDPOINT = "https://api.example.com/login"`
  - `export function validateCredentials({ username, password }) -> { valid: true } | { valid: false, error: "Missing required fields" }`
  - `export function login(username, password) -> { success: true, user: username }`

**Mirror:** `app.js:2-15`. Same logic, values and quoting; only the exports and the rename are new.

- [ ] **Step 1: Add the test setup**

Create `web/package.json` with exactly `{ "type": "module" }`. In the root `package.json`, add `"scripts": { "test": "node --test" }` and leave every other field as it is.

- [ ] **Step 2: Write the failing tests in `test/model.test.mjs`**

Import from `../web/model.js`. Tests:

```js
test("validateCredentials rejects a missing username", () => {
  assert.deepEqual(validateCredentials({ username: "", password: "pw" }),
    { valid: false, error: "Missing required fields" });
});
test("validateCredentials rejects a missing password", () => {
  assert.deepEqual(validateCredentials({ username: "alice", password: "" }),
    { valid: false, error: "Missing required fields" });
});
test("validateCredentials accepts both present", () => {
  assert.deepEqual(validateCredentials({ username: "alice", password: "pw" }), { valid: true });
});
test("validateCredentials treats whitespace-only values as present", () => {
  assert.deepEqual(validateCredentials({ username: "   ", password: " " }), { valid: true });
});
test("login returns the stub success result", () => {
  assert.deepEqual(login("alice", "pw"), { success: true, user: "alice" });
});
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `web/model.js`.

- [ ] **Step 4: Implement `web/model.js`**

Implement the three exports from the Interfaces block. Rules: no `console`, no `document`, no imports. Keep the comment `// Stub: would POST to API_ENDPOINT in real app` inside `login`.

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: 5 tests pass, 0 fail.

- [ ] **Step 6: Commit**

```bash
git add web/package.json web/model.js test/model.test.mjs package.json
git commit -m "Add login model module with node:test coverage"
```

### Task 2: Controller module

**Risk tier:** standard — new module carrying the app's control flow

**Depends on:** Task 1

**Files:**
- Create: `web/controller.js`
- Create: `test/controller.test.mjs`

**Interfaces:**
- Consumes: `validateCredentials` and `login` from `web/model.js` (Task 1), imported in the test as `import * as model from "../web/model.js"`. The view contract `{ getCredentials, onSubmit, showResult, showError }`, defined in Task 3 and faked here.
- Produces: `export function createLoginController({ model, view }) -> { handleSubmit: () => void }`. It calls `view.onSubmit(handleSubmit)` exactly once, during creation.

**Mirror:** `app.js:19-27`. The same branch order and the same `console.log("Logging in:", username)` text (from `app.js:5`).

- [ ] **Step 1: Write the failing tests in `test/controller.test.mjs`**

Use a fake view built by a helper `makeFakeView(credentials)` that returns an object with:
- `handler`, set by `onSubmit(h)`
- `getCredentials()`, which returns `credentials`
- `results` and `errors` arrays, which `showResult` and `showError` push into

Silence the controller's log with `t.mock.method(console, "log", () => {})` in each test that submits. Don't assert on it.

```js
test("createLoginController registers handleSubmit with the view", () => {
  const view = makeFakeView({ username: "alice", password: "pw" });
  const controller = createLoginController({ model, view });
  assert.equal(view.handler, controller.handleSubmit);
});
test("handleSubmit shows the validation error and skips login", (t) => {
  t.mock.method(console, "log", () => {});
  const view = makeFakeView({ username: "", password: "pw" });
  const loginSpy = t.mock.fn(model.login);
  createLoginController({ model: { ...model, login: loginSpy }, view }).handleSubmit();
  assert.deepEqual(view.errors, ["Missing required fields"]);
  assert.deepEqual(view.results, []);
  assert.equal(loginSpy.mock.callCount(), 0);
});
test("handleSubmit shows the login result for valid credentials", (t) => {
  t.mock.method(console, "log", () => {});
  const view = makeFakeView({ username: "alice", password: "pw" });
  createLoginController({ model, view }).handleSubmit();
  assert.deepEqual(view.results, [{ success: true, user: "alice" }]);
  assert.deepEqual(view.errors, []);
});
test("handleSubmit handles each submit independently", (t) => {
  t.mock.method(console, "log", () => {});
  const view = makeFakeView({ username: "", password: "" });
  const { handleSubmit } = createLoginController({ model, view });
  handleSubmit();
  view.credentials = { username: "bob", password: "pw" }; // fake reads this field
  handleSubmit();
  assert.deepEqual(view.errors, ["Missing required fields"]);
  assert.deepEqual(view.results, [{ success: true, user: "bob" }]);
});
```

`makeFakeView` must store the credentials on `view.credentials` and have `getCredentials()` read that field, so the last test can swap them.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm test`
Expected: the controller tests FAIL with `ERR_MODULE_NOT_FOUND` for `web/controller.js`, and the model tests still pass.

- [ ] **Step 3: Implement `createLoginController({ model, view })` in `web/controller.js`**

Follow the spec's four-step `handleSubmit`:
1. Read `view.getCredentials()`.
2. Validate with `model.validateCredentials`.
3. If invalid, call `view.showError(validation.error)` and return.
4. Otherwise, `console.log("Logging in:", username)`, then call `model.login`, then pass the result to `view.showResult`.

No imports, no `document`.

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm test`
Expected: 9 tests pass, 0 fail.

- [ ] **Step 5: Commit**

```bash
git add web/controller.js test/controller.test.mjs
git commit -m "Add login controller with injected model and view"
```

### Task 3: View, bootstrap, and switch-over

**Risk tier:** standard — touches the DOM, changes the page's entry point and deletes `app.js`

**Depends on:** Task 1, Task 2

**Files:**
- Create: `web/view.js`
- Create: `web/main.js`
- Modify: `index.html:13` (the script tag)
- Delete: `app.js`

**Interfaces:**
- Consumes: `createLoginController({ model, view })` from Task 2; `import * as model from "./model.js"` from Task 1.
- Produces: `export function createLoginView(root = document) -> { getCredentials: () => { username, password }, onSubmit: (handler) => void, showResult: (result) => void, showError: (message) => void }`

**Mirror:** `app.js:17-28`. The same ids (`login-form`, `username`, `password`), the same `preventDefault` call, and exactly the same console strings.

- [ ] **Step 1: Implement `createLoginView(root = document)` in `web/view.js`**

- Look up `#login-form`, `#username` and `#password` with `root.getElementById`, once, when the factory is called.
- `getCredentials()` reads `.value` from both inputs.
- `onSubmit(handler)` adds a `submit` listener that calls `e.preventDefault()` and then `handler()`.
- `showResult(result)` calls `console.log("Login result:", result)`.
- `showError(message)` calls `console.error("Validation error:", message)`.

Don't add a null check for the form: per the spec, a missing `#login-form` should throw a `TypeError` from `onSubmit`, as it does today.

- [ ] **Step 2: Implement `web/main.js`**

Write exactly the three imports and the one `createLoginController({ model, view: createLoginView() })` call given in the spec's `web/main.js` section.

- [ ] **Step 3: Switch `index.html` over and delete `app.js`**

Replace `<script src="app.js"></script>` with `<script type="module" src="web/main.js"></script>`. Then run `git rm app.js`.

- [ ] **Step 4: Run the automated checks**

Run: `npm test && node --check web/view.js && node --check web/main.js && ! grep -n "document" web/model.js web/controller.js && ! grep -rn "app.js" index.html && node src/index.js`
Expected:
- 9 tests pass.
- The two `--check` calls print nothing.
- Both greps find nothing, so the command keeps going.
- The last line prints `Hello, world!`, which shows `src/` still works under CommonJS.

- [ ] **Step 5: Manual browser check**

Run `npx serve .` and open the printed URL with the browser's devtools console open.
- Submit with both fields empty. Expect exactly one console.error line, `Validation error: Missing required fields`, and no page reload.
- Type `alice` / `pw` and press Enter in the password field. Expect `Logging in: alice`, then `Login result: {success: true, user: 'alice'}`, and no reload.

If no browser is available to the implementer, report this step as not run so the controller can carry it to your human partner. Don't claim it passed.

- [ ] **Step 6: Commit**

```bash
git add web/view.js web/main.js index.html
git commit -m "Wire MVC modules into index.html and remove app.js"
```
