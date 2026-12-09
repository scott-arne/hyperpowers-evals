# Login Page MVC Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-login-mvc-refactor-design.md`

**Goal:** Split the login page's `app.js` into ES-module model, view and controller files with no change in behavior, with Node unit tests for the model and controller.

**Architecture:** Passive view. `js/view.js` is the only code that touches the DOM or calls `console.log`/`console.error` for results. `js/controller.js` depends only on the view's four methods and the model's two functions, both passed in. `js/main.js` connects them to the real `document`.

**Tech Stack:** Native browser ES modules, Node 26 built-in test runner (`node:test`, `node:assert/strict`). No dependencies.

## Global Constraints

- Native browser ES modules. No bundler, no build step, no runtime dependencies.
- Tests use Node's built-in runner (`node --test`). No test dependencies.
- `src/` must keep working as CommonJS (`node src/index.js` still prints `Hello, world!`). Do not add `"type"` to the root `package.json`.
- Console output must match the current `app.js` exactly: `Logging in:` + username, `Login result:` + result object, and `console.error("Validation error:", "Missing required fields")`.
- Test files are `test/*.test.mjs`. ES modules under `js/` are enabled by `js/package.json` containing `{ "type": "module" }`.
- **Merge-expected files:** `package.json`

## Review Focus

1. **Whitespace-only fields** (`"   "`). The current `validateForm` treats them as present because they are truthy. Keep that behavior; don't add trimming. Pinned in Task 1.
2. **Credentials passed exactly as typed.** A password with spaces or symbols must reach `login` unchanged. Pinned in Task 2.
3. **Missing page element.** The view must throw `Login view: missing element #<id>` right away instead of failing later on a null element. Pinned in Task 3 with a fake document.
4. **The page must not reload on submit.** `preventDefault` has to run before the handler. Pinned in Task 3 with a fake form and a fake event.
5. **Opening `index.html` from disk** (`file://`) fails because browsers block ES modules there. The README Running section in Task 3 says to serve the page over HTTP. Nothing to unit-test.

## Grounding

- Naming: `app.js:4-15`. Functions are camelCase verbs (`login`, `validateForm`) and strings use double quotes.
- Error handling: `app.js:10-15`. Validation returns `{ valid: false, error }` instead of throwing. Keep that. The view's missing-element throw is the only new throw.
- Logic being moved: `app.js:2-8` (constant and `login`), `app.js:10-15` (`validateForm`), `app.js:17-28` (submit handler, split between view and controller).
- Module style: `src/utils.js:1-5` uses CommonJS `module.exports`. The new `js/` code uses ES `export` instead and does not imitate this. `src/` stays as it is.
- Test shape: none. The repo has no tests yet, so these are the first, written with `node:test` `test()` and `node:assert/strict`.

---

### Task 1: Model module and test setup

**Risk tier:** standard — sets up the module and test configuration the other tasks rely on

**Depends on:** none

**Files:**
- Create: `js/package.json`, `js/model.js`, `test/model.test.mjs`
- Modify: `package.json` (add `"scripts": { "test": "node --test" }`, no `"type"` field)

**Interfaces:**
- Consumes: nothing
- Produces (`js/model.js`, named exports):
  - `API_ENDPOINT`: the string `"https://api.example.com/login"`
  - `validateForm({ username, password })` returns `{ valid: true }`, or `{ valid: false, error: "Missing required fields" }` when either field is falsy
  - `login(username, password)` calls `console.log("Logging in:", username)` and returns `{ success: true, user: username }`

**Mirror:** `app.js:2-15`. Move these lines over unchanged, apart from the `export` keywords and destructuring the parameter.

- [ ] **Step 1: Write `test/model.test.mjs`** (import from `../js/model.js`)

```js
test("validateForm rejects missing username", () =>
  assert.deepEqual(validateForm({ username: "", password: "pw" }),
    { valid: false, error: "Missing required fields" }));
test("validateForm rejects missing password", () =>
  assert.deepEqual(validateForm({ username: "alice", password: "" }),
    { valid: false, error: "Missing required fields" }));
test("validateForm rejects both missing", () =>
  assert.deepEqual(validateForm({ username: "", password: "" }),
    { valid: false, error: "Missing required fields" }));
test("validateForm accepts both present", () =>
  assert.deepEqual(validateForm({ username: "alice", password: "pw" }), { valid: true }));
test("validateForm keeps whitespace-only fields valid (current behavior)", () =>
  assert.deepEqual(validateForm({ username: "   ", password: "pw" }), { valid: true }));
test("login returns success with the user", () =>
  assert.deepEqual(login("alice", "pw"), { success: true, user: "alice" }));
```

- [ ] **Step 2: Add `js/package.json` (`{ "type": "module" }`) and the `test` script, then run `npm test`**

Expected: FAIL, because `js/model.js` doesn't exist (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 3: Create `js/model.js` with the three exports above**

- [ ] **Step 4: Run `npm test` and `node src/index.js`**

Expected: 6 tests pass, and `node src/index.js` prints `Hello, world!`.

- [ ] **Step 5: Commit**

```bash
git add js/package.json js/model.js test/model.test.mjs package.json
git commit -m "Add login model module with Node tests"
```

### Task 2: Controller

**Risk tier:** standard — new module that holds the submit flow

**Depends on:** Task 1

**Files:**
- Create: `js/controller.js`, `test/controller.test.mjs`

**Interfaces:**
- Consumes: `validateForm` and `login` from Task 1, through the `model` argument. The view contract below, through the `view` argument.
- Produces: `createLoginController({ model, view })`, which returns `{ handleSubmit }`.
  - When created, it calls `view.onSubmit(handleSubmit)` exactly once.
  - `handleSubmit()` reads `credentials = view.getCredentials()` and runs `model.validateForm(credentials)`. If the result is valid, it calls `view.showResult(model.login(credentials.username, credentials.password))`. Otherwise it calls `view.showError(validation.error)` and does not call `login`.
  - It never touches `document` or `console`.
- View contract (Task 3 implements it): `getCredentials() -> { username, password }`, `onSubmit(handler)`, `showResult(result)`, `showError(message)`.

- [ ] **Step 1: Write `test/controller.test.mjs`**

Fake view: an object that records every call in a `calls` array and returns credentials set by the test. Model: `{ validateForm, login: spy }`, where `validateForm` is the real one from `../js/model.js` and `spy` records its arguments and returns `{ success: true, user: <username> }`. Tests:

```js
test("registers exactly one submit handler", ...)
  // view.onSubmit called once, with the returned handleSubmit
test("valid credentials log in and show the result", ...)
  // credentials { username: "alice", password: "pw" } -> spy called with ("alice", "pw");
  // showResult called once with deep-equal { success: true, user: "alice" }; showError not called
test("credentials are passed to login unchanged", ...)
  // { username: " bob ", password: "p w!#" } -> spy called with (" bob ", "p w!#")
test("empty credentials show the validation error", ...)
  // { username: "", password: "" } -> showError called once with "Missing required fields";
  // spy and showResult not called
```

- [ ] **Step 2: Run `npm test`**

Expected: FAIL, because `js/controller.js` doesn't exist.

- [ ] **Step 3: Create `js/controller.js` exporting `createLoginController` as specified**

- [ ] **Step 4: Run `npm test`**

Expected: all 10 tests pass (6 model + 4 controller).

- [ ] **Step 5: Commit**

```bash
git add js/controller.js test/controller.test.mjs
git commit -m "Add login controller wired through a passive view"
```

### Task 3: View, entry point, and page switch-over

**Risk tier:** standard — connects everything in the browser and deletes the old `app.js`

**Depends on:** Task 1, Task 2

**Files:**
- Create: `js/view.js`, `js/main.js`, `test/view.test.mjs`
- Modify: `index.html:13` (script tag), `README.md` (add a Running section)
- Delete: `app.js`

**Interfaces:**
- Consumes: `js/model.js` exports (Task 1), `createLoginController` (Task 2)
- Produces: `createLoginView(doc = document)` in `js/view.js`.
  - Looks up `login-form`, `username` and `password` once, with `doc.getElementById`, in that order. On the first one that is missing, it throws `new Error("Login view: missing element #<id>")`.
  - Returns `{ getCredentials, onSubmit, showResult, showError }`:
    - `getCredentials()` returns `{ username: usernameInput.value, password: passwordInput.value }`.
    - `onSubmit(handler)` calls `form.addEventListener("submit", e => { e.preventDefault(); handler(); })`.
    - `showResult(result)` calls `console.log("Login result:", result)`.
    - `showError(message)` calls `console.error("Validation error:", message)`.
  - The `doc = document` default must not be evaluated when a `doc` is passed, so Node tests run without a global `document`. A default parameter already behaves this way.
- `js/main.js`: `import * as model from "./model.js"`, then `createLoginController({ model, view: createLoginView() })`. Nothing else.

**Mirror:** `app.js:17-28`. Lines 18-20 and 24/26 move into the view. The branching logic already lives in the controller (Task 2).

- [ ] **Step 1: Write `test/view.test.mjs` using a fake document**

The fake document is an object whose `getElementById(id)` returns entries from a map. The fake form records `addEventListener` calls. This tests the two Review Focus items that would otherwise only be checked by hand. It needs no jsdom, so it stays within the spec's "no test dependencies".

```js
test("throws naming the missing element", ...)
  // map without "password" -> assert.throws(() => createLoginView(fakeDoc),
  //   { message: "Login view: missing element #password" })
test("getCredentials reads input values", ...)
  // inputs { value: "alice" }, { value: "pw" } -> deep-equal { username: "alice", password: "pw" }
test("onSubmit prevents default before calling the handler", ...)
  // capture the "submit" listener; call it with { preventDefault: spy };
  // assert order recorded: ["preventDefault", "handler"]
```

- [ ] **Step 2: Run `npm test`**

Expected: FAIL, because `js/view.js` doesn't exist.

- [ ] **Step 3: Create `js/view.js` and `js/main.js` as specified**

- [ ] **Step 4: Switch the page over**

In `index.html`, replace `<script src="app.js"></script>` with `<script type="module" src="js/main.js"></script>`. Delete `app.js`. In `README.md`, add a `## Running` section saying to serve the folder over HTTP (`npx serve .`) and open the printed URL, because browsers block ES modules on `file://`, and that `npm test` runs the unit tests.

- [ ] **Step 5: Run `npm test` and `node src/index.js`**

Expected: all 13 tests pass, and `node src/index.js` prints `Hello, world!`.

- [ ] **Step 6: Manual browser check**

Run `npx serve .`, open the URL, and open DevTools Console.
- Submit `alice` / `pw`: the console shows `Logging in: alice`, then `Login result: {success: true, user: 'alice'}`.
- Submit empty fields: the console shows an error, `Validation error: Missing required fields`.
- The page doesn't reload in either case, and the console shows no module-loading errors.

If no browser is available, load the page with a headless browser (for example `npx playwright`), capture the console messages for both submits, and record them as evidence.

- [ ] **Step 7: Commit**

```bash
git add js/view.js js/main.js test/view.test.mjs index.html README.md
git rm app.js
git commit -m "Switch login page to ES-module MVC and remove app.js"
```
