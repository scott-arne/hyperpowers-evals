# Login User Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-03-login-user-tracking-design.md`

**Goal:** Record who logged in, in `localStorage`, through a shared `session.js` module that other forms can read later.

**Architecture:** `session.js` owns the `currentUser` record in `localStorage` and exposes `setCurrentUser`, `getCurrentUser` and `clearCurrentUser`. `login()` in `app.js` returns a stubbed `userId`. A new `handleLogin()` in `app.js` validates the form, logs in, and saves the user on success. Both files are plain browser scripts that also export through `module.exports` under Node, so `node --test` can load them.

**Tech Stack:** Plain browser JavaScript (classic `<script>` tags, no bundler), Node's built-in test runner (`node:test`, `node:assert/strict`). Node v26 is installed.

## Global Constraints

- No new dependencies. `package.json` gains only `"scripts": { "test": "node --test" }`.
- The storage key is exactly `currentUser`. The stored value is JSON: `{ userId, username, loggedInAt }`, where `loggedInAt` is an ISO-8601 string from `new Date().toISOString()`.
- `login(username, password)` keeps its signature. The stub `userId` is exactly `"user-" + username`.
- Storage errors never throw out of `session.js`. `setCurrentUser` and `clearCurrentUser` log through `console.error`, and `getCurrentUser` returns `null`.
- `session.js` reads `globalThis.localStorage` when each call is made, never once at load time.
- `index.html` loads `session.js` before `app.js`.
- Out of scope: a backend audit trail, logout UI, and changes to other forms.
- **Merge-expected files:** `package.json`

## Grounding

- Naming and module export: `src/utils.js:1-5`. camelCase function declarations, `module.exports = { ... }` at the bottom. The browser files add a `typeof module !== "undefined"` guard because they also run as classic scripts.
- Error handling: `app.js:10-15` and `app.js:25-27`. Failures come back as plain result objects, and errors are reported with `console.error`.
- Test shape: none. The repo has no tests or test runner yet, and Task 1 creates the first test file.
- Browser script loading: `index.html:13`. There's one `<script src="app.js"></script>` at the end of `<body>`.

## Browser/Node notes for implementers

- In a browser, top-level `function` declarations in a classic script become globals that later scripts can see. That's how `app.js` reaches `session.js`'s functions.
- Don't declare a top-level `const`/`let` in `app.js` named `setCurrentUser`, `getCurrentUser` or `clearCurrentUser`. Classic scripts share one global scope, so the browser would throw "Identifier has already been declared". `app.js` reaches them through a `session` object instead.
- Node 26 has its own `localStorage` accessor on `globalThis`. Tests replace it with `Object.defineProperty(globalThis, "localStorage", { value, configurable: true, writable: true })`. Plain assignment isn't reliable.

---

### Task 1: `session.js` module with tests

**Risk tier:** standard (a new module that other forms will depend on, plus the repo's first test setup)

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `session.test.js`
- Modify: `package.json` (add the `scripts` block)

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `setCurrentUser({ userId: string, username: string }): void`
  - `getCurrentUser(): { userId: string, username: string, loggedInAt: string } | null`
  - `clearCurrentUser(): void`
  - In the browser, all three are globals. Under Node, they come from `require("./session.js")`.

**Mirror:** `src/utils.js:1-5`. Function declarations, then `module.exports` at the bottom.

- [ ] **Step 1: Add the test script to `package.json`**

The whole file afterward:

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

- [ ] **Step 2: Write the failing tests in `session.test.js`**

```js
const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { setCurrentUser, getCurrentUser, clearCurrentUser } = require("./session.js");

function installStorage(storage) {
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
}

function fakeStorage() {
  const data = new Map();
  return {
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

beforeEach(() => {
  installStorage(fakeStorage());
});

test("saves a user and reads it back", () => {
  setCurrentUser({ userId: "user-alice", username: "alice" });
  const user = getCurrentUser();
  assert.equal(user.userId, "user-alice");
  assert.equal(user.username, "alice");
  assert.equal(typeof user.loggedInAt, "string");
  assert.equal(new Date(user.loggedInAt).toISOString(), user.loggedInAt);
});

test("stores the record under the currentUser key", () => {
  setCurrentUser({ userId: "user-alice", username: "alice" });
  const raw = globalThis.localStorage.getItem("currentUser");
  assert.equal(JSON.parse(raw).userId, "user-alice");
});

test("returns null when nobody is saved", () => {
  assert.equal(getCurrentUser(), null);
});

test("returns null when the stored value is corrupt", () => {
  globalThis.localStorage.setItem("currentUser", "{not json");
  assert.equal(getCurrentUser(), null);
});

test("clearCurrentUser removes the record", () => {
  setCurrentUser({ userId: "user-alice", username: "alice" });
  clearCurrentUser();
  assert.equal(getCurrentUser(), null);
});

test("storage errors are logged, not thrown", (t) => {
  const errorLog = t.mock.method(console, "error", () => {});
  installStorage(throwingStorage());
  assert.doesNotThrow(() => setCurrentUser({ userId: "user-alice", username: "alice" }));
  assert.doesNotThrow(() => clearCurrentUser());
  assert.equal(getCurrentUser(), null);
  assert.equal(errorLog.mock.callCount(), 2);
});
```

- [ ] **Step 3: Run the tests to see them fail**

Run: `npm test`
Expected: FAIL with `Cannot find module './session.js'`.

- [ ] **Step 4: Write `session.js`**

```js
// Shared record of who is logged in, kept in localStorage so any form can read it.
const CURRENT_USER_KEY = "currentUser";

function setCurrentUser({ userId, username }) {
  try {
    const record = { userId, username, loggedInAt: new Date().toISOString() };
    globalThis.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(record));
  } catch (err) {
    console.error("Could not save current user:", err);
  }
}

function getCurrentUser() {
  try {
    const raw = globalThis.localStorage.getItem(CURRENT_USER_KEY);
    return raw === null ? null : JSON.parse(raw);
  } catch (err) {
    return null;
  }
}

function clearCurrentUser() {
  try {
    globalThis.localStorage.removeItem(CURRENT_USER_KEY);
  } catch (err) {
    console.error("Could not clear current user:", err);
  }
}

if (typeof module !== "undefined") {
  module.exports = { setCurrentUser, getCurrentUser, clearCurrentUser };
}
```

- [ ] **Step 5: Run the tests to see them pass**

Run: `npm test`
Expected: PASS, 6 tests, 0 failures.

- [ ] **Step 6: Commit**

```bash
git add session.js session.test.js package.json
git commit -m "Add session module for the logged-in user"
```

---

### Task 2: Save the user after login in `app.js` and load `session.js` in `index.html`

**Risk tier:** standard (changes three files and connects the login flow to Task 1's module)

**Depends on:** Task 1

**Files:**
- Modify: `app.js` (whole file; it's 29 lines)
- Modify: `index.html:13` (add a script tag)
- Create: `app.test.js`

**Interfaces:**
- Consumes: `setCurrentUser({ userId, username })` from Task 1, through `require("./session.js")` under Node and the browser global otherwise.
- Produces:
  - `login(username: string, password: string): { success: boolean, user: string, userId: string }`
  - `handleLogin(username: string, password: string): { success: boolean, user?: string, userId?: string, error?: string }`. It validates, calls `login`, and on success calls `setCurrentUser`. If validation fails, it returns `{ success: false, error }` and saves nothing.
  - Under Node, `module.exports = { login, validateForm, handleLogin }`.

**Mirror:** `app.js:10-15`. Result objects instead of exceptions.

- [ ] **Step 1: Write the failing tests in `app.test.js`**

```js
const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { getCurrentUser } = require("./session.js");
const { login, handleLogin } = require("./app.js");

function fakeStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

beforeEach((t) => {
  Object.defineProperty(globalThis, "localStorage", {
    value: fakeStorage(),
    configurable: true,
    writable: true,
  });
  t.mock.method(console, "log", () => {});
  t.mock.method(console, "error", () => {});
});

test("login returns a userId built from the username", () => {
  const result = login("alice", "secret");
  assert.equal(result.success, true);
  assert.equal(result.user, "alice");
  assert.equal(result.userId, "user-alice");
});

test("handleLogin saves the current user on success", () => {
  const result = handleLogin("alice", "secret");
  assert.equal(result.success, true);
  const user = getCurrentUser();
  assert.equal(user.userId, "user-alice");
  assert.equal(user.username, "alice");
});

test("handleLogin saves nothing when validation fails", () => {
  const result = handleLogin("alice", "");
  assert.equal(result.success, false);
  assert.equal(result.error, "Missing required fields");
  assert.equal(getCurrentUser(), null);
});
```

- [ ] **Step 2: Run the tests to see them fail**

Run: `npm test`
Expected: FAIL in `app.test.js`. The current `app.js` touches `document` at load time (`ReferenceError: document is not defined`), and it exports nothing.

- [ ] **Step 3: Rewrite `app.js`**

The whole file afterward:

```js
// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

// In the browser, session.js's functions are globals; under Node, load the module.
const session = typeof module !== "undefined" ? require("./session.js") : globalThis;

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app; the real API is expected to return the user's ID
  return { success: true, user: username, userId: "user-" + username };
}

function validateForm(formData) {
  if (!formData.username || !formData.password) {
    return { valid: false, error: "Missing required fields" };
  }
  return { valid: true };
}

function handleLogin(username, password) {
  const validation = validateForm({ username, password });
  if (!validation.valid) {
    console.error("Validation error:", validation.error);
    return { success: false, error: validation.error };
  }
  const result = login(username, password);
  if (result.success) {
    session.setCurrentUser({ userId: result.userId, username: result.user });
  }
  console.log("Login result:", result);
  return result;
}

if (typeof document !== "undefined") {
  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    handleLogin(username, password);
  });
}

if (typeof module !== "undefined") {
  module.exports = { login, validateForm, handleLogin };
}
```

- [ ] **Step 4: Load `session.js` before `app.js` in `index.html`**

Replace line 13:

```html
  <script src="app.js"></script>
```

with:

```html
  <script src="session.js"></script>
  <script src="app.js"></script>
```

- [ ] **Step 5: Run the tests to see them pass**

Run: `npm test`
Expected: PASS, 9 tests (6 from `session.test.js`, 3 from `app.test.js`), 0 failures.

- [ ] **Step 6: Check the script order**

Run: `grep -n '<script' index.html`
Expected: `session.js` on line 13, `app.js` on line 14.

- [ ] **Step 7: Commit**

```bash
git add app.js app.test.js index.html
git commit -m "Save the logged-in user after login"
```
