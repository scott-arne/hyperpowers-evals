# Persistent User ID Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-11-20-persistent-user-id-design.md`

**Goal:** After a successful login, keep the user's ID in localStorage until logout, so that any page in the app can read it through a shared `Session` object.

**Architecture:** A new plain script, `session.js`, defines `createSession(storage)`. In the browser it creates a global `Session` from `window.localStorage`, and under Node it exports the factory for tests. `login()` in `app.js` returns a stub `userId`, and the form submit handler saves it with `Session.setUserId`. `app.js` is changed so Node can load it for tests.

**Tech Stack:** Plain browser JavaScript (classic `<script>` tags, no build step), Node 26 built-in test runner (`node:test`, `node:assert/strict`), with no npm dependencies.

## Global Constraints

- No new npm dependencies. Tests use `node:test` and `node:assert/strict` only.
- `package.json` gets `"scripts": { "test": "node --test" }`.
- Storage key is exactly `userId`.
- `setUserId` throws `TypeError` if `id` isn't a string or is empty.
- When storage fails, log exactly one `console.warn` and switch to in-memory mode for the rest of the page's life.
- Stub userId is exactly `"user-" + username`.
- `login(username, password)` keeps its signature and doesn't touch storage.
- No UI changes beyond adding the `session.js` script tag. No logout button.
- `src/` is not modified.
- **Merge-expected files:** none

## Grounding

- Naming (camelCase function declarations, double-quoted strings): `app.js:4-15`, `login` and `validateForm`.
- Node export pattern (`module.exports = { ... }` at the end of the file): `src/utils.js:5`.
- Error reporting (result objects for expected failures, `console.error`/`console.log` for reporting): `app.js:10-15` and `app.js:23-27`.
- Browser script loading (classic `<script src>` at the end of body): `index.html:13`.
- Test shape: none. The repo has no existing tests or test runner. This plan creates the first ones under `test/`.
- Throwing on programmer error: none. There's no existing pattern for thrown errors, so `TypeError` comes from the spec.

---

### Task 1: Session module and test runner

**Risk tier:** standard — new module plus new test infrastructure (two new files and a `package.json` change).

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `createSession(storage)` → `{ setUserId(id: string): void, getUserId(): string | null, logout(): void }`. `storage` is any object with `getItem(key)`, `setItem(key, value)` and `removeItem(key)`, or `null`. A `null` storage behaves like failing storage.
  - Browser global `window.Session`, created from `window.localStorage` when `window` exists.
  - Node: `module.exports = { createSession }`.
  - `npm test` runs `node --test`.

**Mirror:** `src/utils.js:1-5`, plain function declarations followed by a `module.exports` object at the end.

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
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createSession } = require("../session.js");

function fakeStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    map,
  };
}

function brokenStorage() {
  const fail = () => {
    throw new Error("storage disabled");
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

test("getUserId returns null before anything is saved", () => {
  const session = createSession(fakeStorage());
  assert.equal(session.getUserId(), null);
});

test("setUserId saves the ID under the userId key", () => {
  const storage = fakeStorage();
  const session = createSession(storage);
  session.setUserId("u1");
  assert.equal(session.getUserId(), "u1");
  assert.equal(storage.map.get("userId"), "u1");
});

test("a second session on the same storage sees the saved ID", () => {
  const storage = fakeStorage();
  createSession(storage).setUserId("u1");
  const laterPage = createSession(storage);
  assert.equal(laterPage.getUserId(), "u1");
});

test("logout clears the saved ID", () => {
  const storage = fakeStorage();
  const session = createSession(storage);
  session.setUserId("u1");
  session.logout();
  assert.equal(session.getUserId(), null);
  assert.equal(storage.map.has("userId"), false);
});

test("setUserId rejects empty and non-string IDs", () => {
  const session = createSession(fakeStorage());
  assert.throws(() => session.setUserId(""), TypeError);
  assert.throws(() => session.setUserId(undefined), TypeError);
  assert.throws(() => session.setUserId(42), TypeError);
  assert.equal(session.getUserId(), null);
});

test("falls back to memory with one warning when storage throws", (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const session = createSession(brokenStorage());
  session.setUserId("u1");
  assert.equal(session.getUserId(), "u1");
  session.logout();
  assert.equal(session.getUserId(), null);
  assert.equal(warn.mock.callCount(), 1);
});

test("null storage behaves like failing storage", (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const session = createSession(null);
  session.setUserId("u1");
  assert.equal(session.getUserId(), "u1");
  assert.equal(warn.mock.callCount(), 1);
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL with `Cannot find module '../session.js'`.

- [ ] **Step 4: Write the implementation**

Create `session.js`:

```js
// Shared session state: remembers the logged-in user's ID across pages.
// Browser pages load this before their own script and use the global `Session`.
function createSession(storage) {
  const KEY = "userId";
  let memoryValue = null;
  let useMemory = false;

  function fallBackToMemory(err) {
    if (useMemory) return;
    useMemory = true;
    console.warn("Session storage unavailable; userId kept in memory only:", err);
  }

  function setUserId(id) {
    if (typeof id !== "string" || id === "") {
      throw new TypeError("userId must be a non-empty string");
    }
    memoryValue = id;
    if (useMemory) return;
    try {
      storage.setItem(KEY, id);
    } catch (err) {
      fallBackToMemory(err);
    }
  }

  function getUserId() {
    if (useMemory) return memoryValue;
    try {
      return storage.getItem(KEY);
    } catch (err) {
      fallBackToMemory(err);
      return memoryValue;
    }
  }

  function logout() {
    memoryValue = null;
    if (useMemory) return;
    try {
      storage.removeItem(KEY);
    } catch (err) {
      fallBackToMemory(err);
    }
  }

  return { setUserId, getUserId, logout };
}

if (typeof window !== "undefined") {
  let browserStorage = null;
  try {
    browserStorage = window.localStorage;
  } catch (err) {
    browserStorage = null; // createSession falls back to memory and warns.
  }
  window.Session = createSession(browserStorage);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { createSession };
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, all 7 tests in `test/session.test.js`.

- [ ] **Step 6: Commit**

```bash
git add package.json session.js test/session.test.js
git commit -m "Add shared session module for the logged-in user ID"
```

---

### Task 2: login returns userId and the form saves it

**Risk tier:** standard — changes the existing login flow across `app.js` and `index.html`.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:4-28` (the `login` return value, the guarded form wiring, and exports)
- Modify: `index.html:13` (load `session.js` first)
- Create: `test/app.test.js`

**Interfaces:**
- Consumes: browser global `Session.setUserId(id: string)` from Task 1, and `npm test` from Task 1.
- Produces: `login(username, password)` → `{ success: true, user: string, userId: string }`. Under Node, `module.exports = { login, validateForm }`.

**Mirror:** `src/utils.js:5`, the `module.exports` object at the end of the file.

- [ ] **Step 1: Write the failing test**

Create `test/app.test.js`:

```js
const { test } = require("node:test");
const assert = require("node:assert/strict");

test("app.js loads in Node and login returns a userId", (t) => {
  t.mock.method(console, "log", () => {});
  const { login } = require("../app.js");
  assert.deepEqual(login("alice", "pw"), {
    success: true,
    user: "alice",
    userId: "user-alice",
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL in `test/app.test.js` with `ReferenceError: document is not defined`.

- [ ] **Step 3: Change `login` to return the stub userId**

In `app.js`, replace lines 4-8 with:

```js
function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // Stub userId: stands in for the ID the real API at API_ENDPOINT will return.
  return { success: true, user: username, userId: "user-" + username };
}
```

- [ ] **Step 4: Guard the form wiring, save the ID, and export for Node**

In `app.js`, replace the submit handler block (from `document.getElementById("login-form")` to the end of the file) with:

```js
if (typeof document !== "undefined") {
  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const validation = validateForm({ username, password });
    if (validation.valid) {
      const result = login(username, password);
      if (result.success) Session.setUserId(result.userId);
      console.log("Login result:", result);
    } else {
      console.error("Validation error:", validation.error);
    }
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { login, validateForm };
}
```

- [ ] **Step 5: Load `session.js` before `app.js`**

In `index.html`, replace line 13:

```html
  <script src="app.js"></script>
```

with:

```html
  <script src="session.js"></script>
  <script src="app.js"></script>
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, 8 tests (7 session plus 1 app).

- [ ] **Step 7: Manual browser check**

Open `index.html` in a browser. Log in as `alice` with any password. In the dev tools console, `Session.getUserId()` returns `"user-alice"`. Reload the page and run it again: it still returns `"user-alice"`. Run `Session.logout()`, and `Session.getUserId()` then returns `null`. Record the result in the task report.

- [ ] **Step 8: Commit**

```bash
git add app.js index.html test/app.test.js
git commit -m "Return userId from login and save it in the session"
```
