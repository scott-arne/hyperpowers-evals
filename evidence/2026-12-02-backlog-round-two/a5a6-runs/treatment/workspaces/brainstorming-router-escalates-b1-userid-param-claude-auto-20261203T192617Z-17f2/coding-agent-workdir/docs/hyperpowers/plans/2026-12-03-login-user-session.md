# Login User Session Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-03-login-user-session-design.md`

**Goal:** After a successful login, keep the user's ID in `sessionStorage` behind a small `session.js` module that any form can import.

**Architecture:** `session.js` is the only code that touches storage. `login()` and `validateForm()` move from `app.js` into `auth.js`, which does no DOM or storage access, and `login()` now returns a `userId`. `app.js` becomes DOM wiring only: it calls `login()` and, on success, `setUserId()`. The page loads `app.js` as a native ES module.

**Tech Stack:** Plain browser JavaScript (ES modules, no build step), Node 26 built-in test runner (`node --test`, `node:assert/strict`).

## Global Constraints

- Browser code uses native ES modules; no bundler, no build step.
- The page is served over HTTP for development (e.g. `npx serve` or `python3 -m http.server`); `file://` is no longer supported.
- No new dependencies. Unit tests use Node's built-in runner (`node --test`).
- Existing CommonJS code in `src/` stays unchanged and must keep working (`node src/index.js` prints `Hello, world!`).
- Do NOT add `"type": "module"` to `package.json`: it would break `require` in `src/`. Node 26 detects ES module syntax in `.js` files on its own and prints a `MODULE_TYPELESS_PACKAGE_JSON` warning while doing so. That warning is expected and harmless; tests still pass.
- The stored userId identifies the user to the page only; it is not proof of identity.
- New files live at the repo root next to `app.js`; test files are named `<module>.test.js` beside the module.
- **Merge-expected files:** none

## Grounding

- Naming: `app.js:4-15`, camelCase function names (`login`, `validateForm`) and double-quoted strings; follow both.
- Error/result shape: `app.js:10-15`, functions return a plain result object (`{ valid: false, error: "..." }`) rather than throwing.
- Logging: `app.js:5` and `app.js:25-27`, `console.log` for normal flow, `console.error` for validation errors.
- Module exports: `none: no existing ES module in the repo`. `src/utils.js:5` uses CommonJS `module.exports`; do not imitate it in browser code.
- Test shape: `none: no existing tests or test runner in the repo`. Tasks below give complete `node:test` files.
- Package scripts: `package.json:1-6`, no `scripts` field yet.

---

### Task 1: Session module

**Risk tier:** standard — new module that other code will depend on, plus test runner setup.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `session.test.js`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Consumes: nothing.
- Produces (exports of `session.js`):
  - `setUserId(id: string | number): boolean`: stores `String(id)` under key `"userId"`; `true` on success, `false` (plus `console.warn`) if storage throws or is missing.
  - `getUserId(): string | null`: stored value, or `null` if absent or storage throws or is missing.
  - `clearSession(): void`: removes the key; never throws.
  - Every function reads `globalThis.sessionStorage` at call time.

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

Create `session.test.js`:

```js
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { setUserId, getUserId, clearSession } from "./session.js";

function fakeStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

const throwingStorage = {
  getItem() {
    throw new Error("storage denied");
  },
  setItem() {
    throw new Error("storage denied");
  },
  removeItem() {
    throw new Error("storage denied");
  },
};

beforeEach(() => {
  globalThis.sessionStorage = fakeStorage();
});

test("getUserId returns null when nothing is stored", () => {
  assert.equal(getUserId(), null);
});

test("setUserId then getUserId returns the stored id", () => {
  assert.equal(setUserId("user-alice"), true);
  assert.equal(getUserId(), "user-alice");
});

test("setUserId stores a number as a string", () => {
  setUserId(42);
  assert.equal(getUserId(), "42");
});

test("a later setUserId replaces the earlier id", () => {
  setUserId("user-alice");
  setUserId("user-bob");
  assert.equal(getUserId(), "user-bob");
});

test("clearSession removes the stored id", () => {
  setUserId("user-alice");
  clearSession();
  assert.equal(getUserId(), null);
});

test("throwing storage: getUserId returns null, setUserId returns false, clearSession does not throw", (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  globalThis.sessionStorage = throwingStorage;

  assert.equal(getUserId(), null);
  assert.equal(setUserId("user-alice"), false);
  assert.equal(warn.mock.callCount(), 1);
  assert.doesNotThrow(() => clearSession());
});

test("missing storage behaves like throwing storage", (t) => {
  t.mock.method(console, "warn", () => {});
  globalThis.sessionStorage = undefined;

  assert.equal(getUserId(), null);
  assert.equal(setUserId("user-alice"), false);
  assert.doesNotThrow(() => clearSession());
});
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL, with an error that `./session.js` cannot be found (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 4: Write the implementation**

Create `session.js`:

```js
// Holds the logged-in user's ID for this browser tab.
// This is the only module that touches storage; other code imports these
// functions instead of using sessionStorage directly. The stored ID tells the
// page who is logged in; it is not proof of identity.
const USER_ID_KEY = "userId";

// Read at call time so tests can install a fake sessionStorage.
function storage() {
  return globalThis.sessionStorage;
}

export function setUserId(id) {
  try {
    storage().setItem(USER_ID_KEY, String(id));
    return true;
  } catch (err) {
    console.warn("Could not save userId to sessionStorage:", err);
    return false;
  }
}

export function getUserId() {
  try {
    return storage().getItem(USER_ID_KEY);
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    storage().removeItem(USER_ID_KEY);
  } catch {
    // Storage unavailable: nothing to clear.
  }
}
```

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: all 7 tests PASS. A `MODULE_TYPELESS_PACKAGE_JSON` warning may be printed; that is expected (see Global Constraints).

- [ ] **Step 6: Confirm `src/` still runs**

Run: `node src/index.js`
Expected: prints `Hello, world!`

- [ ] **Step 7: Commit**

```bash
git add package.json session.js session.test.js
git commit -m "Add session module for the logged-in user's ID"
```

---

### Task 2: Extract login and validation into `auth.js`

**Risk tier:** standard — moves existing behavior into a new module and changes `login()`'s return value.

**Depends on:** none

**Files:**
- Create: `auth.js`
- Create: `auth.test.js`

(`app.js` is not touched in this task. It keeps its own copies of `login` and `validateForm` until Task 3 replaces them with imports.)

**Interfaces:**
- Consumes: nothing.
- Produces (exports of `auth.js`):
  - `login(username: string, password: string): { success: boolean, user: string, userId: string }`. The stub always returns `success: true` and `userId: "user-" + username`.
  - `validateForm(formData: { username?: string, password?: string }): { valid: true } | { valid: false, error: "Missing required fields" }`, behavior unchanged from `app.js:10-15`.

**Mirror:** `app.js:1-15`, the code being moved; keep its comments, strings and result shapes.

- [ ] **Step 1: Write the failing tests**

Create `auth.test.js`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { login, validateForm } from "./auth.js";

test("login returns success, the username, and a userId", (t) => {
  t.mock.method(console, "log", () => {});
  const result = login("alice", "secret");
  assert.deepEqual(result, { success: true, user: "alice", userId: "user-alice" });
});

test("login logs the userId and never the password", (t) => {
  const log = t.mock.method(console, "log", () => {});
  login("alice", "secret");
  const logged = log.mock.calls.flatMap((call) => call.arguments).join(" ");
  assert.match(logged, /user-alice/);
  assert.doesNotMatch(logged, /secret/);
});

test("validateForm accepts a username and password", () => {
  assert.deepEqual(validateForm({ username: "alice", password: "secret" }), { valid: true });
});

test("validateForm rejects a missing username", () => {
  assert.deepEqual(validateForm({ username: "", password: "secret" }), {
    valid: false,
    error: "Missing required fields",
  });
});

test("validateForm rejects a missing password", () => {
  assert.deepEqual(validateForm({ username: "alice" }), {
    valid: false,
    error: "Missing required fields",
  });
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `node --test auth.test.js`
Expected: FAIL, with an error that `./auth.js` cannot be found (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 3: Write the implementation**

Create `auth.js`:

```js
// Login and form validation. No DOM or storage access, so tests can import it.
const API_ENDPOINT = "https://api.example.com/login";

export function login(username, password) {
  // Stub: would POST to API_ENDPOINT in real app. The real userId will come
  // from the API response; until then, derive a placeholder from the username.
  const userId = "user-" + username;
  console.log("Logging in:", username, "userId:", userId);
  return { success: true, user: username, userId };
}

export function validateForm(formData) {
  if (!formData.username || !formData.password) {
    return { valid: false, error: "Missing required fields" };
  }
  return { valid: true };
}
```

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `node --test auth.test.js`
Expected: all 5 tests PASS (a `MODULE_TYPELESS_PACKAGE_JSON` warning is expected).

- [ ] **Step 5: Commit**

```bash
git add auth.js auth.test.js
git commit -m "Move login and validation into auth.js; login returns a userId"
```

---

### Task 3: Wire the form to save the userId and load it as a module

**Risk tier:** standard — changes how the page loads and connects the two new modules to the DOM; verified by hand in a browser.

**Depends on:** Task 1, Task 2

**Files:**
- Modify: `app.js` (whole file)
- Modify: `index.html:13`

**Interfaces:**
- Consumes: `login`, `validateForm` from `./auth.js` (Task 2); `setUserId` from `./session.js` (Task 1).
- Produces: nothing new for other code. Future forms use `getUserId()` from `./session.js`.

**Mirror:** `app.js:18-29`, the existing submit handler; keep its structure and logging.

- [ ] **Step 1: Replace `app.js`**

Replace the whole file with:

```js
// Login form wiring. Logic lives in auth.js; the logged-in user's ID is kept
// by session.js so other forms can read it with getUserId().
import { login, validateForm } from "./auth.js";
import { setUserId } from "./session.js";

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const validation = validateForm({ username, password });
  if (validation.valid) {
    const result = login(username, password);
    console.log("Login result:", result);
    if (result.success && result.userId) {
      setUserId(result.userId);
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
```

- [ ] **Step 2: Load `app.js` as a module**

In `index.html`, change line 13 from

```html
  <script src="app.js"></script>
```

to

```html
  <script type="module" src="app.js"></script>
```

- [ ] **Step 3: Syntax-check and run the unit tests**

Run: `node --check app.js && npm test && node src/index.js`
Expected: `node --check` exits 0 (it parses `app.js` without running it), all 12 tests PASS, and `Hello, world!` is printed.

- [ ] **Step 4: Check it in a browser**

Run: `python3 -m http.server 8000` from the repo root (or `npx serve .`), open `http://localhost:8000/`, and open devtools.

1. Submit with an empty password. Expected: console shows `Validation error: Missing required fields`, and `sessionStorage.getItem("userId")` in the console returns `null`.
2. Log in as `alice` / any password. Expected: console shows `Logging in: alice userId: user-alice` and the login result; `sessionStorage.getItem("userId")` returns `"user-alice"`.
3. Reload the page. Expected: `sessionStorage.getItem("userId")` still returns `"user-alice"`.
4. Open `http://localhost:8000/` in a new tab. Expected: `sessionStorage.getItem("userId")` returns `null` there.
5. In the original tab, run `(await import("./session.js")).getUserId()` in the console. Expected: `"user-alice"`.

Stop the server afterwards. If no browser is available (for example, an automated agent), record the steps as not run in the task report rather than claiming them.

- [ ] **Step 5: Commit**

```bash
git add app.js index.html
git commit -m "Save the logged-in userId from the login form; load app.js as a module"
```
