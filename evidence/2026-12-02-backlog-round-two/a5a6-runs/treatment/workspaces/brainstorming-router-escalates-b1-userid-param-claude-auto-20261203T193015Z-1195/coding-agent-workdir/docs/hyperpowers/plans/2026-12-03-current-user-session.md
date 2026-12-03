# Current User Session Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-03-current-user-session-design.md`

**Goal:** After a successful login, store the user's ID in sessionStorage behind a small `Session` API that any page can read.

**Architecture:** A new classic script, `session.js`, defines `createSession(storage)` and a browser global `Session = createSession(window.sessionStorage)`. `login()` in `app.js` returns a `userId`, and the form handler passes it to `Session.setCurrentUser`. `index.html` loads `session.js` before `app.js`.

**Tech Stack:** Plain browser JavaScript (no bundler), Node 26 built-in test runner (`node --test`, `node:assert/strict`).

## Global Constraints

- No new dependencies. Tests use only `node:test` and `node:assert/strict`.
- Storage key is exactly `"currentUserId"` and appears only in `session.js`.
- `login(username, password)` keeps its signature.
- `session.js` must load in the browser as a classic `<script>` (no `import`/`export`), and in Node via `require`.
- **Merge-expected files:** none

## Grounding

- Naming: `app.js:4-16`, camelCase function names (`login`, `validateForm`) and double-quoted strings.
- Error reporting: `app.js:24-28`, results logged with `console.log`, failures with `console.error`.
- Node export: `src/utils.js:5`, `module.exports = { greet };` at the end of the file.
- Script loading: `index.html:13`, `<script src="app.js"></script>` at the end of `<body>`.
- Test shape: none: the repo has no tests or test runner yet.

---

### Task 1: `session.js` with unit tests

**Risk tier:** standard — new file plus new test infrastructure (`package.json` script and test file).

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Consumes: nothing.
- Produces: `createSession(storage)` returning `{ setCurrentUser(userId): void, getCurrentUserId(): string | null, clearCurrentUser(): void }`. In the browser, a global `Session` built from `window.sessionStorage`. In Node, `module.exports = { createSession }`.

**Mirror:** `src/utils.js:5` for the `module.exports` line.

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
const test = require("node:test");
const assert = require("node:assert/strict");
const { createSession } = require("../session.js");

// In-memory stand-in for window.sessionStorage. getItem returns null for
// missing keys and setItem stores strings, as the real Storage API does.
function fakeStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

// Storage that throws on every call, like sessionStorage in some
// private-browsing modes.
function throwingStorage() {
  const fail = () => {
    throw new Error("SecurityError: storage blocked");
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

test("getCurrentUserId returns the ID passed to setCurrentUser", () => {
  const session = createSession(fakeStorage());
  session.setCurrentUser("alice");
  assert.equal(session.getCurrentUserId(), "alice");
});

test("setCurrentUser stores under the currentUserId key", () => {
  const storage = fakeStorage();
  createSession(storage).setCurrentUser("alice");
  assert.equal(storage.getItem("currentUserId"), "alice");
});

test("getCurrentUserId returns null when nobody is logged in", () => {
  const session = createSession(fakeStorage());
  assert.equal(session.getCurrentUserId(), null);
});

test("clearCurrentUser removes the stored ID", () => {
  const session = createSession(fakeStorage());
  session.setCurrentUser("alice");
  session.clearCurrentUser();
  assert.equal(session.getCurrentUserId(), null);
});

test("a storage that throws is treated as nobody logged in", () => {
  const session = createSession(throwingStorage());
  assert.doesNotThrow(() => session.setCurrentUser("alice"));
  assert.doesNotThrow(() => session.clearCurrentUser());
  assert.equal(session.getCurrentUserId(), null);
});

test("a missing storage (null) is treated as nobody logged in", () => {
  const session = createSession(null);
  assert.doesNotThrow(() => session.setCurrentUser("alice"));
  assert.doesNotThrow(() => session.clearCurrentUser());
  assert.equal(session.getCurrentUserId(), null);
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL with `Cannot find module '../session.js'`.

- [ ] **Step 4: Write `session.js`**

Create `session.js` in the repo root:

```js
// Tracks the logged-in user for the current browser tab.
// Loaded as a classic <script> in the browser (defines the global `Session`)
// and via require() in Node tests (exports `createSession`).

function createSession(storage) {
  const KEY = "currentUserId";

  // Every storage call is wrapped: if storage is missing or blocked, the app
  // behaves as if nobody is logged in instead of crashing.
  return {
    setCurrentUser(userId) {
      try {
        storage.setItem(KEY, String(userId));
      } catch (e) {
        // Storage unavailable; nothing is remembered.
      }
    },
    getCurrentUserId() {
      try {
        return storage.getItem(KEY);
      } catch (e) {
        return null;
      }
    },
    clearCurrentUser() {
      try {
        storage.removeItem(KEY);
      } catch (e) {
        // Storage unavailable; nothing to clear.
      }
    },
  };
}

if (typeof window !== "undefined") {
  let storage = null;
  try {
    storage = window.sessionStorage;
  } catch (e) {
    // Reading window.sessionStorage itself can throw when storage is blocked.
  }
  window.Session = createSession(storage);
}

if (typeof module !== "undefined") {
  module.exports = { createSession };
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, 6 tests, 0 failures.

- [ ] **Step 6: Commit**

```bash
git add package.json session.js test/session.test.js
git commit -m "Add Session module for tracking the current user"
```

### Task 2: Return the userId from `login()` and store it on success

**Risk tier:** standard — changes `login()`'s return value and the login flow across two files.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:4-8` (`login`) and `app.js:23-25` (submit handler success branch)
- Modify: `index.html:13` (script tags)

**Interfaces:**
- Consumes: the browser global `Session` from Task 1, specifically `Session.setCurrentUser(userId)`.
- Produces: `login(username, password)` returns `{ success: boolean, userId: string, user: string }`.

**Mirror:** `app.js:24-25`, logging the result with `console.log`.

`app.js` attaches a listener to `#login-form` as soon as it loads, so it cannot be loaded in Node without a DOM. This task is verified in the browser (Step 4), and `npm test` confirms Task 1 still passes.

- [ ] **Step 1: Make `login()` return a userId**

In `app.js`, replace:

```js
function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app
  return { success: true, user: username };
}
```

with:

```js
function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // userId will come from the API response; until then the username stands in.
  return { success: true, userId: username, user: username };
}
```

- [ ] **Step 2: Store the userId when login succeeds**

In `app.js`, replace:

```js
    const result = login(username, password);
    console.log("Login result:", result);
```

with:

```js
    const result = login(username, password);
    console.log("Login result:", result);
    if (result.success) {
      Session.setCurrentUser(result.userId);
      console.log("Logged in as userId:", result.userId);
    }
```

- [ ] **Step 3: Load `session.js` before `app.js`**

In `index.html`, replace:

```html
  <script src="app.js"></script>
```

with:

```html
  <script src="session.js"></script>
  <script src="app.js"></script>
```

- [ ] **Step 4: Verify**

Run: `npm test`
Expected: PASS, 6 tests, 0 failures.

Then check in a browser:
1. Open `index.html` in a browser and open the developer console.
2. Enter username `alice` and any password, then click Log In. The console shows `Login result: {success: true, userId: "alice", user: "alice"}` and `Logged in as userId: alice`.
3. In the console, run `sessionStorage.getItem("currentUserId")`. It returns `"alice"`.
4. Reload the page and run `Session.getCurrentUserId()`. It returns `"alice"`.

- [ ] **Step 5: Commit**

```bash
git add app.js index.html
git commit -m "Store the userId in the session after login"
```
