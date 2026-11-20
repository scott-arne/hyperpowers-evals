# Login User Session Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-11-20-login-user-session-design.md`

**Goal:** Persist the ID of the logged-in user in `localStorage` until logout, through one shared `session.js` module that any form can import.

**Architecture:** A new browser ES module, `session.js` at the repository root, owns the single storage key `"userId"` and exports `setUserId`, `getUserId` and `clearSession`. `app.js` becomes an ES module: `login()` returns a `userId`, the submit handler stores it on success, and a new exported `logout()` clears it. `index.html` loads `app.js` with `type="module"`.

**Tech Stack:** Plain browser JavaScript (ES modules, no build step); Node v26 built-in test runner (`node:test`, `node:assert/strict`) for unit tests.

## Global Constraints

- Storage key is exactly `"userId"`; only `session.js` reads or writes it.
- `login(username, password)` keeps its two-parameter signature.
- No `"type"` field is added to `package.json`; the CommonJS code in `src/` must keep working unchanged.
- `package.json` gains only `"scripts": { "test": "node --test" }`. No linter, formatter or other dependency.
- No new UI (no logout button), no server-side session, no tracking endpoint, no migration of `src/`.
- **Merge-expected files:** none

## Grounding

- Naming (camelCase functions, double-quoted strings in browser code): `app.js:4-15`, `login` and `validateForm`.
- Module export shape: `src/utils.js:1-5`, CommonJS `module.exports`. The new browser code uses ES `export` instead, per spec decision 4; this citation shows only the one-function-per-concern style to follow.
- Error reporting in browser code: `app.js:24-26`, `console.log` for results and `console.error` for validation failures. `session.js` uses `console.warn` for degraded storage, per the spec.
- Test shape: none: the repository has no tests or test runner yet. Task 1 sets up the first one.
- Browser entry point: `index.html:14`, `<script src="app.js"></script>`.

---

### Task 1: `session.js` module with unit tests

**Risk tier:** standard — new module plus first test-runner setup in a repo with no tests.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add `scripts`)

**Interfaces:**
- Consumes: nothing.
- Produces (ES module exports from `./session.js`):
  - `setUserId(id: string | number): void`. Throws `TypeError` for `null`, `undefined` or `""`. Stores `String(id)` under `"userId"`. If storage throws, calls `console.warn` and returns normally.
  - `getUserId(): string | null`. Returns the stored string, or `null` when absent or when storage throws.
  - `clearSession(): void`. Removes `"userId"`. If storage throws, calls `console.warn` and returns normally.
  - All three read `globalThis.localStorage` at call time, not at import time.

**Mirror:** `app.js:10-15`, a small named function with an early guard and a plain return; follow that style.

- [ ] **Step 1: Add the test script to `package.json`**

Replace the file's contents with:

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
import { setUserId, getUserId, clearSession } from "../session.js";

function memoryStorage() {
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
  globalThis.localStorage = memoryStorage();
});

test("getUserId returns null when nothing is stored", () => {
  assert.equal(getUserId(), null);
});

test("setUserId then getUserId returns the stored ID", () => {
  setUserId("abc");
  assert.equal(getUserId(), "abc");
});

test("setUserId stores the ID under the userId key", () => {
  setUserId("abc");
  assert.equal(globalThis.localStorage.getItem("userId"), "abc");
});

test("setUserId stores numeric IDs as strings", () => {
  setUserId(42);
  assert.equal(getUserId(), "42");
});

test("a later setUserId overwrites the earlier ID", () => {
  setUserId("first");
  setUserId("second");
  assert.equal(getUserId(), "second");
});

test("clearSession removes the stored ID", () => {
  setUserId("abc");
  clearSession();
  assert.equal(getUserId(), null);
});

test("setUserId throws TypeError for null, undefined and empty string", () => {
  for (const bad of [null, undefined, ""]) {
    assert.throws(() => setUserId(bad), TypeError);
  }
  assert.equal(getUserId(), null);
});

test("storage failures do not throw and getUserId returns null", (t) => {
  t.mock.method(console, "warn", () => {});
  globalThis.localStorage = throwingStorage();
  assert.doesNotThrow(() => setUserId("abc"));
  assert.doesNotThrow(() => clearSession());
  assert.equal(getUserId(), null);
  assert.equal(console.warn.mock.callCount(), 2);
});

test("missing localStorage behaves like a storage failure", (t) => {
  t.mock.method(console, "warn", () => {});
  globalThis.localStorage = undefined;
  assert.doesNotThrow(() => setUserId("abc"));
  assert.doesNotThrow(() => clearSession());
  assert.equal(getUserId(), null);
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL. The run reports that `../session.js` cannot be found (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 4: Write the implementation**

Create `session.js`:

```js
// Owns the logged-in user's session. The only code that touches storage.
const STORAGE_KEY = "userId";

export function setUserId(id) {
  if (id === null || id === undefined || id === "") {
    throw new TypeError("setUserId requires a non-empty user ID");
  }
  try {
    globalThis.localStorage.setItem(STORAGE_KEY, String(id));
  } catch (err) {
    console.warn("Could not save user session:", err);
  }
}

export function getUserId() {
  try {
    return globalThis.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    globalThis.localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn("Could not clear user session:", err);
  }
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, 9 tests, 0 failures.

- [ ] **Step 6: Confirm `src/` still runs**

Run: `node src/index.js`
Expected: prints `Hello, world!`

- [ ] **Step 7: Commit**

```bash
git add package.json session.js test/session.test.js
git commit -m "Add session module for persisting the logged-in user ID"
```

---

### Task 2: Store the user ID on login and add logout

**Risk tier:** standard — multi-file change to the browser entry point, verified by hand because `app.js` touches the DOM when it loads.

**Depends on:** Task 1

**Files:**
- Modify: `app.js` (whole file, 28 lines)
- Modify: `index.html:14`

**Interfaces:**
- Consumes: `setUserId(id)` and `clearSession()` from `./session.js` (Task 1).
- Produces:
  - `login(username, password)` returns `{ success: true, user: username, userId: "user-" + username }`.
  - `export function logout(): void`, which calls `clearSession()`.

**Mirror:** `app.js:17-28`, the existing submit handler; keep its structure and add only the store-on-success call.

- [ ] **Step 1: Update `app.js`**

Replace the file's contents with:

```js
// Simple webapp with login form handling
import { setUserId, clearSession } from "./session.js";

const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app; the real response supplies userId
  return { success: true, user: username, userId: "user-" + username };
}

export function logout() {
  clearSession();
}

function validateForm(formData) {
  if (!formData.username || !formData.password) {
    return { valid: false, error: "Missing required fields" };
  }
  return { valid: true };
}

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const validation = validateForm({ username, password });
  if (validation.valid) {
    const result = login(username, password);
    console.log("Login result:", result);
    if (result.success) {
      setUserId(result.userId);
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
```

- [ ] **Step 2: Load `app.js` as a module**

In `index.html`, change line 14 from:

```html
  <script src="app.js"></script>
```

to:

```html
  <script type="module" src="app.js"></script>
```

- [ ] **Step 3: Confirm the unit tests still pass**

Run: `npm test`
Expected: PASS, 9 tests, 0 failures.

- [ ] **Step 4: Check syntax of `app.js` as a module**

Run: `node --check --input-type=module < app.js`
Expected: no output, exit code 0.

- [ ] **Step 5: Verify in a browser**

ES modules do not load from `file://`, so serve the directory:

Run: `python3 -m http.server 8000` from the repository root, then open `http://localhost:8000/`.

Check, using the browser DevTools:
1. The console shows no errors on load.
2. Enter username `alice` and any password, then submit. The console shows `Login result:` with `userId: "user-alice"`.
3. Application → Local Storage → `http://localhost:8000` shows key `userId` with value `user-alice`.
4. Reload the page. The `userId` entry is still there.
5. In the console, run `(await import('./app.js')).logout()`. The `userId` entry is gone.
6. Submit with an empty password. The console shows `Validation error: Missing required fields`, and no `userId` entry is written.

If no browser is available to the implementer, report these checks as not run rather than as passed.

- [ ] **Step 6: Commit**

```bash
git add app.js index.html
git commit -m "Store logged-in user ID on login and add logout"
```
