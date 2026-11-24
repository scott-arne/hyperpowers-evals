# Login User Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-11-23-login-user-tracking-design.md`

**Goal:** After a successful login, save the user's ID in `sessionStorage` so other code on the page can read it with `getCurrentUserId()`.

**Architecture:** A new `src/session.js` holds the `login` stub (moved from `app.js`, now returning a `userId`) plus `setCurrentUserId` and `getCurrentUserId`. It loads as a plain browser script and can also be required from Node. `app.js` keeps the form handling and calls `setCurrentUserId` after a successful login. `index.html` loads `src/session.js` before `app.js`.

**Tech Stack:** Plain browser JavaScript (classic scripts, no bundler), Node `node:test` + `node:assert/strict` for tests (Node v26 is installed).

## Global Constraints

- No new dependencies: tests use Node's built-in `node:test`.
- `login(username, password)` keeps its signature.
- Storage key is exactly `currentUserId`, in `sessionStorage`.
- The placeholder user ID is exactly `"user-" + username`.
- A failed login, or a result without `userId`, stores nothing.
- `sessionStorage` errors are not caught: they surface in the console.
- Out of scope: logout or clearing the ID, a login history, server-side auditing.
- **Merge-expected files:** none

## Grounding

- Naming (camelCase functions, `UPPER_SNAKE` constants): `app.js:2-15`
- Node module export shape: `src/utils.js:1-5` (`module.exports = { greet };`)
- Error handling (report to the console, don't throw): `app.js:23-27`
- Login stub being moved: `app.js:1-8`
- Test shape: none: the repo has no tests or test runner yet.

---

### Task 1: `src/session.js` with tests

**Risk tier:** standard — new module plus the repo's first test setup

**Depends on:** none

**Files:**
- Create: `src/session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add a `scripts.test` entry)

**Interfaces:**
- Consumes: nothing
- Produces (top-level globals in the browser, `module.exports` in Node):
  - `API_ENDPOINT: string`
  - `login(username: string, password: string) => { success: boolean, user: string, userId: string }`
  - `setCurrentUserId(id: string) => void`
  - `getCurrentUserId() => string | null`

**Mirror:** `src/utils.js:1-5` for the export line; `app.js:2-8` for the stub being moved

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
const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { login, setCurrentUserId, getCurrentUserId } = require("../src/session");

// Minimal in-memory stand-in for the browser's sessionStorage.
function createFakeStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

beforeEach(() => {
  globalThis.sessionStorage = createFakeStorage();
});

test("login returns success and a placeholder userId", () => {
  const result = login("alice", "pw");
  assert.equal(result.success, true);
  assert.equal(result.userId, "user-alice");
});

test("getCurrentUserId returns null when nothing is stored", () => {
  assert.equal(getCurrentUserId(), null);
});

test("getCurrentUserId returns the stored id", () => {
  setCurrentUserId("user-alice");
  assert.equal(getCurrentUserId(), "user-alice");
  assert.equal(globalThis.sessionStorage.getItem("currentUserId"), "user-alice");
});
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL with `Cannot find module '../src/session'`

- [ ] **Step 4: Write `src/session.js`**

```js
// Login and current-user tracking. Loaded as a plain <script> in the browser
// (functions become globals) and require()-able from Node for tests.
const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // Placeholder userId until the real API returns one.
  return { success: true, user: username, userId: "user-" + username };
}

// sessionStorage is looked up on each call (not at load) so tests can swap it.
function setCurrentUserId(id) {
  globalThis.sessionStorage.setItem("currentUserId", id);
}

function getCurrentUserId() {
  return globalThis.sessionStorage.getItem("currentUserId");
}

if (typeof module !== "undefined") {
  module.exports = { API_ENDPOINT, login, setCurrentUserId, getCurrentUserId };
}
```

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: 3 tests pass, 0 fail.

- [ ] **Step 6: Commit**

```bash
git add package.json src/session.js test/session.test.js
git commit -m "Add session module that tracks the logged-in user ID"
```

### Task 2: Wire session tracking into the login form

**Risk tier:** standard — changes the page's script loading and the submit handler, which can only be checked by hand

**Depends on:** Task 1

**Files:**
- Modify: `app.js:1-8` (remove the moved stub) and `app.js:23-25` (store the ID)
- Modify: `index.html:14` (add a script tag)

**Interfaces:**
- Consumes: the globals `login(username, password)` and `setCurrentUserId(id)` from `src/session.js` (Task 1)
- Produces: nothing new

**Mirror:** `app.js:23-27` for the existing success/failure branches

- [ ] **Step 1: Remove the stub from `app.js`**

Delete lines 1-8 (the comment, `API_ENDPOINT`, and `login`) and replace them with this single comment line. Both scripts share the page's global scope, so leaving `const API_ENDPOINT` here would throw a redeclaration error.

```js
// Login form handling. login() and setCurrentUserId() come from src/session.js.
```

- [ ] **Step 2: Store the ID after a successful login**

Replace the `if (validation.valid) { ... }` block in the submit handler with:

```js
  if (validation.valid) {
    const result = login(username, password);
    console.log("Login result:", result);
    if (result.success && result.userId) {
      setCurrentUserId(result.userId);
    }
  } else {
```

The resulting `app.js` should be:

```js
// Login form handling. login() and setCurrentUserId() come from src/session.js.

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
    if (result.success && result.userId) {
      setCurrentUserId(result.userId);
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
```

- [ ] **Step 3: Load `src/session.js` before `app.js` in `index.html`**

Replace `  <script src="app.js"></script>` with:

```html
  <script src="src/session.js"></script>
  <script src="app.js"></script>
```

- [ ] **Step 4: Run the unit tests (regression check)**

Run: `npm test`
Expected: 3 tests pass, 0 fail.

- [ ] **Step 5: Check by hand in a browser**

Serve the repo root (`python3 -m http.server 8000`) and open `http://localhost:8000/index.html`.
1. Submit with username `alice` and any password. In devtools, `sessionStorage.getItem("currentUserId")` returns `"user-alice"`, and the console shows no errors.
2. Run `sessionStorage.clear()`, then submit with the password empty. The console shows `Validation error: Missing required fields`, and `sessionStorage.getItem("currentUserId")` returns `null`.

If no browser is available (for example, a headless agent), say so in the task report instead of claiming the check passed.

- [ ] **Step 6: Commit**

```bash
git add app.js index.html
git commit -m "Store the logged-in user ID after a successful login"
```
