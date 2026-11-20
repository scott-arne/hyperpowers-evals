# Login userId Session Store Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-11-20-login-userid-session-design.md`

**Goal:** After a successful login, store the userId from the login response in sessionStorage through a shared `session.js` module that this and future forms import.

**Architecture:** A new ES module `session.js` at the repository root is the only code that touches `sessionStorage`; it exports `setUserId`, `getUserId` and `clearUserId`, none of which throw. `app.js` becomes an ES module, imports `setUserId`, and calls it after a successful `login()`. `index.html` loads `app.js` with `type="module"`.

**Tech Stack:** Plain browser JavaScript (ES modules), Node v26 built-in test runner (`node:test`, `node:assert/strict`). No dependencies.

## Global Constraints

- Storage is `sessionStorage`, key `"userId"`; only `session.js` touches it.
- `login(username, password)` keeps its signature; the userId comes from its return value.
- `setUserId`, `getUserId` and `clearUserId` never throw.
- No dependencies are added. Tests use only `node:test` and `node:assert/strict`.
- Do not add `"type": "module"` to `package.json`: `src/index.js` and `src/utils.js` use `require`.
- Do not modify anything under `src/`.
- Pages are served over HTTP for manual checks (ES modules do not load from `file://`).
- Code style follows `app.js`: two-space indent, double quotes, semicolons.

Confirmed before writing (2026-11-20, Node v26.13.1): `node --test` loads a `.js` test file and the `.js` module it imports as ES modules with no `"type"` field in `package.json`, and `globalThis.sessionStorage` is assignable (it has a setter), so tests can replace it with a fake.

## Grounding

- Function and naming style: `app.js:4-8` (`login`, camelCase function declarations, double quotes, semicolons).
- Error reporting: `app.js:26` uses `console.error` for a validation failure; `session.js` uses `console.error` for a missing ID and `console.warn` for storage failures, per the spec.
- Module exports: `src/utils.js:1-5` exports named functions (CommonJS `module.exports`); `session.js` exports the same way in ES module syntax (`export function`).
- Script loading: `index.html:13` is the classic `<script src="app.js"></script>` tag that changes to a module.
- Package scripts: `package.json:1-6` has no `scripts` field.
- Test shape: none: the repository has no tests or test runner.

---

### Task 1: Shared session module with unit tests

**Risk tier:** standard — new module and new test setup (test script in `package.json`), which is new tooling in this repository.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json:1-6` (add `scripts.test`)

**Interfaces:**
- Consumes: nothing.
- Produces: from `session.js`:
  - `setUserId(id: string): void`. Stores `String(id)` under `"userId"`. For `null`, `undefined` or `""`, stores nothing and calls `console.error`. If storage throws or is absent, calls `console.warn` and returns.
  - `getUserId(): string | null`. Returns the stored value, or `null` when nothing is stored or storage throws or is absent.
  - `clearUserId(): void`. Removes `"userId"`. If storage throws or is absent, calls `console.warn` and returns.

**Mirror:** `src/utils.js:1-5`, a small module of named function declarations with named exports.

- [ ] **Step 1: Add the test script to `package.json`**

Replace the whole file with:

```json
{
  "name": "drill-test-project",
  "version": "1.0.0",
  "description": "Test project for Drill scenarios",
  "main": "src/index.js",
  "scripts": {
    "test": "node --test"
  }
}
```

- [ ] **Step 2: Write the failing tests**

Create `test/session.test.js`:

```js
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { setUserId, getUserId, clearUserId } from "../session.js";

function fakeStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      data.set(key, String(value));
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

function throwingStorage() {
  const fail = () => {
    throw new Error("storage disabled");
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

beforeEach(() => {
  globalThis.sessionStorage = fakeStorage();
});

test("setUserId then getUserId returns the id", () => {
  setUserId("user-42");
  assert.equal(getUserId(), "user-42");
});

test("setUserId stores under the userId key", () => {
  setUserId("user-42");
  assert.equal(globalThis.sessionStorage.getItem("userId"), "user-42");
});

test("getUserId returns null when nothing is stored", () => {
  assert.equal(getUserId(), null);
});

test("clearUserId removes the id", () => {
  setUserId("user-42");
  clearUserId();
  assert.equal(getUserId(), null);
});

for (const missing of [null, undefined, ""]) {
  test(`setUserId(${JSON.stringify(missing)}) stores nothing and logs an error`, (t) => {
    const error = t.mock.method(console, "error", () => {});
    setUserId(missing);
    assert.equal(getUserId(), null);
    assert.equal(error.mock.callCount(), 1);
  });
}

test("setUserId with a missing id leaves an existing id in place", (t) => {
  t.mock.method(console, "error", () => {});
  setUserId("user-42");
  setUserId(undefined);
  assert.equal(getUserId(), "user-42");
});

test("throwing storage: no function throws, getUserId returns null", (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  globalThis.sessionStorage = throwingStorage();
  assert.doesNotThrow(() => setUserId("user-42"));
  assert.doesNotThrow(() => clearUserId());
  assert.equal(getUserId(), null);
  assert.equal(warn.mock.callCount(), 2);
});

test("absent storage: no function throws, getUserId returns null", (t) => {
  t.mock.method(console, "warn", () => {});
  globalThis.sessionStorage = undefined;
  assert.doesNotThrow(() => setUserId("user-42"));
  assert.doesNotThrow(() => clearUserId());
  assert.equal(getUserId(), null);
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL. The test file cannot load because `session.js` does not exist (`ERR_MODULE_NOT_FOUND` naming `session.js`).

- [ ] **Step 4: Write the module**

Create `session.js`:

```js
// Shared session store. The only code that touches sessionStorage.
const KEY = "userId";

export function setUserId(id) {
  if (id === null || id === undefined || id === "") {
    console.error("setUserId: missing userId, nothing stored");
    return;
  }
  try {
    globalThis.sessionStorage.setItem(KEY, String(id));
  } catch (err) {
    console.warn("setUserId: sessionStorage unavailable", err);
  }
}

export function getUserId() {
  try {
    return globalThis.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function clearUserId() {
  try {
    globalThis.sessionStorage.removeItem(KEY);
  } catch (err) {
    console.warn("clearUserId: sessionStorage unavailable", err);
  }
}
```

When `sessionStorage` is `undefined`, the property access throws a `TypeError` inside the `try`, which covers the "absent storage" case.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, 11 tests, 0 failures, and no warning about module type.

- [ ] **Step 6: Commit**

```bash
git add session.js test/session.test.js package.json
git commit -m "Add shared session module for storing the logged-in userId"
```

### Task 2: Store the userId after login

**Risk tier:** standard — changes how the page loads its script (classic to ES module) and wires login to storage across two files; verified by hand in a browser.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:1-8` (import, `login` return value) and `app.js:22-25` (store on success)
- Modify: `index.html:13` (module script tag)

**Interfaces:**
- Consumes: `setUserId(id: string): void` from `./session.js` (Task 1).
- Produces: `login(username, password)` returns `{ success: boolean, user: string, userId: string }`.

**Mirror:** `app.js:22-27`, the existing success/failure branch in the submit handler; the new call goes inside the success branch.

`app.js` reads `document` at the top level, so it cannot be loaded under `node --test` without a DOM. Per the spec, this task is verified by hand; Task 1's tests cover the storage behaviour.

- [ ] **Step 1: Make `index.html` load `app.js` as a module**

In `index.html`, change line 13 from:

```html
  <script src="app.js"></script>
```

to:

```html
  <script type="module" src="app.js"></script>
```

- [ ] **Step 2: Update `app.js`**

Replace lines 1-8 of `app.js`:

```js
// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app
  return { success: true, user: username };
}
```

with:

```js
// Simple webapp with login form handling
import { setUserId } from "./session.js";

const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app; the server's reply
  // supplies userId. Placeholder until the real call exists.
  return { success: true, user: username, userId: "stub-user-id" };
}
```

Then in the submit handler, replace:

```js
    const result = login(username, password);
    console.log("Login result:", result);
```

with:

```js
    const result = login(username, password);
    console.log("Login result:", result);
    if (result.success) {
      setUserId(result.userId);
    }
```

Leave `validateForm` and the `else` branch unchanged. A failed login does not call any `session.js` function.

- [ ] **Step 3: Confirm the unit tests still pass**

Run: `npm test`
Expected: PASS, 11 tests, 0 failures.

- [ ] **Step 4: Check the page by hand**

Run from the repository root: `python3 -m http.server 8000`
Open `http://localhost:8000/` in a browser and open the developer console.

1. Run `sessionStorage.clear()` in the console and reload.
2. Submit with an empty password. Expected: `Validation error: Missing required fields`, and `sessionStorage.getItem("userId")` returns `null`.
3. Enter any username and password and submit. Expected: `Login result:` logs an object containing `userId: "stub-user-id"`, and `sessionStorage.getItem("userId")` returns `"stub-user-id"`.
4. Reload the page. Expected: `sessionStorage.getItem("userId")` still returns `"stub-user-id"`.
5. The console shows no module-loading errors.

Stop the server with Ctrl-C.

- [ ] **Step 5: Commit**

```bash
git add app.js index.html
git commit -m "Store userId from login response in the shared session module"
```
