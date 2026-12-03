# Session User Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-03-session-user-tracking-design.md`

**Goal:** Remember who is logged in for the browser session so any page or form can read it, starting with the existing login form.

**Architecture:** A new browser script `session.js` exposes a global `Session` object (`setCurrentUser`, `getCurrentUser`, `clearCurrentUser`) over `sessionStorage`. `login()` in `app.js` returns a `userId`, and the form handler stores the user through `Session` when login succeeds. Both scripts end with a guarded `module.exports` so Node's built-in test runner can load them; there's no bundler.

**Tech Stack:** Plain browser JavaScript (classic `<script>` tags), Node 26 built-in test runner (`node --test`, `node:test`, `node:assert/strict`). No dependencies.

## Global Constraints

- Storage is `sessionStorage` under the key `"currentUser"`, holding `JSON.stringify({ userId, username })`.
- `login(username, password)` keeps its signature and returns `{ success: true, user: username, userId }`; while stubbed, `userId` is `"stub-" + username`.
- No new npm dependencies; tests run with `npm test` → `node --test`.
- Browser behaviour of `app.js` is unchanged apart from storing and logging the user on success.
- Node 26 defines `globalThis.sessionStorage` as an accessor. Tests must install their fake with `Object.defineProperty(globalThis, "sessionStorage", { value, configurable: true, writable: true })`, because plain assignment goes through Node's own setter. (Verified with Node v26.14.0.)
- **Merge-expected files:** none

## Grounding

- Naming / function style: `app.js:4-8`, camelCase top-level `function` declarations that return plain result objects.
- Error reporting: `app.js:10-15` returns `{ valid, error }` objects for expected failures, and `app.js:27` uses `console.error` for user-facing validation errors. Storage failures follow the same console-based style with `console.warn`.
- CommonJS export: `src/utils.js:5` (`module.exports = { greet };`). The browser scripts guard this with `typeof module !== "undefined"`.
- Script loading: `index.html:13` (`<script src="app.js"></script>`).
- Test shape: `none: no existing tests or test runner in the repo`. This plan introduces `test/*.test.js` using `node:test`.

## File Structure

- `session.js` (create, repo root, next to `app.js`) — the only code that touches `sessionStorage`.
- `app.js` (modify) — `login()` returns `userId`; the handler stores the user; DOM wiring is guarded; exports for tests.
- `index.html` (modify) — loads `session.js` before `app.js`.
- `package.json` (modify) — adds the `test` script.
- `test/session.test.js` (create) — unit tests for `Session`.
- `test/app.test.js` (create) — unit test for `login()`.

---

### Task 1: Session module with tests

**Risk tier:** standard — new module plus test infrastructure; this is the identity store other forms will depend on.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json`

**Interfaces:**
- Consumes: nothing.
- Produces: global `Session` (browser) / `module.exports = Session` (Node) with:
  - `Session.setCurrentUser({ userId: string, username: string }) → void`. Throws `Error("setCurrentUser requires a userId")` when `userId` is missing or empty. Storage errors are caught and reported with `console.warn`.
  - `Session.getCurrentUser() → { userId: string, username: string } | null`
  - `Session.clearCurrentUser() → void`

**Mirror:** `src/utils.js:1-5`, a small single-purpose module that ends in one export line.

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

- [ ] **Step 2: Write the failing tests in `test/session.test.js`**

```js
const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const Session = require("../session.js");

function installStorage(storage) {
  Object.defineProperty(globalThis, "sessionStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
}

function fakeStorage() {
  const data = new Map();
  return {
    data,
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

function throwingStorage() {
  const fail = () => {
    throw new Error("storage unavailable");
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

let storage;
beforeEach(() => {
  storage = fakeStorage();
  installStorage(storage);
});

test("setCurrentUser then getCurrentUser returns the same user", () => {
  Session.setCurrentUser({ userId: "u-1", username: "alice" });
  assert.deepEqual(Session.getCurrentUser(), { userId: "u-1", username: "alice" });
  assert.equal(storage.data.get("currentUser"), JSON.stringify({ userId: "u-1", username: "alice" }));
});

test("getCurrentUser returns null when nobody is stored", () => {
  assert.equal(Session.getCurrentUser(), null);
});

test("clearCurrentUser removes the stored user", () => {
  Session.setCurrentUser({ userId: "u-1", username: "alice" });
  Session.clearCurrentUser();
  assert.equal(Session.getCurrentUser(), null);
  assert.equal(storage.data.has("currentUser"), false);
});

test("corrupt stored JSON returns null and is removed", () => {
  storage.data.set("currentUser", "{not json");
  assert.equal(Session.getCurrentUser(), null);
  assert.equal(storage.data.has("currentUser"), false);
});

test("stored value without a userId returns null and is removed", () => {
  storage.data.set("currentUser", JSON.stringify({ username: "alice" }));
  assert.equal(Session.getCurrentUser(), null);
  assert.equal(storage.data.has("currentUser"), false);
});

test("setCurrentUser throws when userId is missing", () => {
  assert.throws(() => Session.setCurrentUser({ username: "alice" }), /requires a userId/);
  assert.throws(() => Session.setCurrentUser({ userId: "", username: "alice" }), /requires a userId/);
  assert.equal(storage.data.has("currentUser"), false);
});

test("throwing storage warns instead of throwing", (t) => {
  installStorage(throwingStorage());
  const warn = t.mock.method(console, "warn", () => {});
  assert.doesNotThrow(() => Session.setCurrentUser({ userId: "u-1", username: "alice" }));
  assert.equal(Session.getCurrentUser(), null);
  assert.doesNotThrow(() => Session.clearCurrentUser());
  assert.equal(warn.mock.callCount(), 3);
});

test("missing sessionStorage warns instead of throwing", (t) => {
  installStorage(undefined);
  const warn = t.mock.method(console, "warn", () => {});
  assert.doesNotThrow(() => Session.setCurrentUser({ userId: "u-1", username: "alice" }));
  assert.equal(Session.getCurrentUser(), null);
  assert.equal(warn.mock.callCount(), 2);
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL with `Cannot find module '../session.js'`.

- [ ] **Step 4: Write `session.js`**

```js
// The user logged in for this browser session, shared by every page and form.
// Load this script before any script that reads or sets the current user.
const Session = (() => {
  const KEY = "currentUser";

  // Read at call time so tests (and browsers that block storage) are handled.
  function storage() {
    return globalThis.sessionStorage;
  }

  function setCurrentUser({ userId, username } = {}) {
    if (!userId) {
      throw new Error("setCurrentUser requires a userId");
    }
    try {
      storage().setItem(KEY, JSON.stringify({ userId, username }));
    } catch (err) {
      console.warn("Could not save current user:", err);
    }
  }

  function getCurrentUser() {
    let raw;
    try {
      raw = storage().getItem(KEY);
    } catch (err) {
      console.warn("Could not read current user:", err);
      return null;
    }
    if (raw === null || raw === undefined) {
      return null;
    }
    let user;
    try {
      user = JSON.parse(raw);
    } catch {
      user = null;
    }
    if (!user || typeof user !== "object" || !user.userId) {
      clearCurrentUser();
      return null;
    }
    return { userId: user.userId, username: user.username };
  }

  function clearCurrentUser() {
    try {
      storage().removeItem(KEY);
    } catch (err) {
      console.warn("Could not clear current user:", err);
    }
  }

  return { setCurrentUser, getCurrentUser, clearCurrentUser };
})();

if (typeof module !== "undefined") module.exports = Session;
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, all 8 tests in `test/session.test.js`.

- [ ] **Step 6: Commit**

```bash
git add package.json session.js test/session.test.js
git commit -m "Add session module for the current logged-in user"
```

---

### Task 2: Return userId from login and store it on success

**Risk tier:** standard — changes `login()`'s return contract and wires `app.js` to `Session` across three files.

**Depends on:** Task 1

**Files:**
- Modify: `app.js` (whole file, 29 lines)
- Modify: `index.html:13`
- Create: `test/app.test.js`

**Interfaces:**
- Consumes: `Session.setCurrentUser({ userId, username })` from Task 1 (a global in the browser).
- Produces: `login(username: string, password: string) → { success: true, user: string, userId: string }`, plus `module.exports = { login, validateForm }` in Node.

**Mirror:** `app.js:4-8`, keep the existing stub style and the pre-login `console.log`.

- [ ] **Step 1: Write the failing test in `test/app.test.js`**

```js
const { test } = require("node:test");
const assert = require("node:assert/strict");

test("login returns the userId with the result", (t) => {
  t.mock.method(console, "log", () => {});
  const { login } = require("../app.js");
  assert.deepEqual(login("alice", "pw"), {
    success: true,
    user: "alice",
    userId: "stub-alice",
  });
});

test("validateForm still rejects missing fields", () => {
  const { validateForm } = require("../app.js");
  assert.deepEqual(validateForm({ username: "alice" }), {
    valid: false,
    error: "Missing required fields",
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL in `test/app.test.js` with `ReferenceError: document is not defined`, because `app.js` attaches the form listener unconditionally at load. The session tests still pass.

- [ ] **Step 3: Replace `app.js`**

```js
// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app; the real userId comes from its response
  return { success: true, user: username, userId: "stub-" + username };
}

function validateForm(formData) {
  if (!formData.username || !formData.password) {
    return { valid: false, error: "Missing required fields" };
  }
  return { valid: true };
}

if (typeof document !== "undefined") {
  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const validation = validateForm({ username, password });
    if (validation.valid) {
      const result = login(username, password);
      console.log("Login result:", result);
      if (result.success) {
        Session.setCurrentUser({ userId: result.userId, username: result.user });
        console.log(`Logged in: ${result.user} (${result.userId})`);
      }
    } else {
      console.error("Validation error:", validation.error);
    }
  });
}

if (typeof module !== "undefined") module.exports = { login, validateForm };
```

- [ ] **Step 4: Load `session.js` in `index.html`**

Replace line 13:

```html
  <script src="app.js"></script>
```

with:

```html
  <script src="session.js"></script>
  <script src="app.js"></script>
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, all 10 tests (8 session + 2 app).

- [ ] **Step 6: Manual browser check**

Open `index.html` in a browser and submit username `alice`, password `pw`. In the devtools console, expect `Logged in: alice (stub-alice)`. Run `Session.getCurrentUser()` and expect `{ userId: "stub-alice", username: "alice" }`. Reload the page and run it again: same result. If the check can't be run (no browser available), say so in the task report instead of claiming it passed.

- [ ] **Step 7: Commit**

```bash
git add app.js index.html test/app.test.js
git commit -m "Return userId from login and remember the user for the session"
```
