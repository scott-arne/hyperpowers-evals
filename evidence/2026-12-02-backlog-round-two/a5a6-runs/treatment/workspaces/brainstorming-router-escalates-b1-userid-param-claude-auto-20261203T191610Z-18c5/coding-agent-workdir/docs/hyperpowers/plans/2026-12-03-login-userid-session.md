# Login userId and Session Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-03-login-userid-session-design.md`

**Goal:** When a user logs in, `login()` returns a `userId` that is stored in localStorage through a reusable `Session` module, so other forms can read it later.

**Architecture:** A new plain-script `session.js` at the repo root defines a global `Session` object with `setUserId`, `getUserId` and `clearUserId`. Every storage call is wrapped in try/catch. `index.html` loads it before `app.js`. `app.js`'s stub `login()` returns `userId` (the username for now), and the submit handler saves it on success.

**Tech Stack:** Plain browser JavaScript (classic `<script>` tags, no bundler), Node's built-in `node:test` and `node:assert` for unit tests. Node v26 is installed locally.

## Global Constraints

- The storage key is the single constant `"userId"`.
- Only the ID is stored, never a password or token.
- Storage failures must never make login fail: `setUserId` and `clearUserId` do nothing, and `getUserId` returns `null`.
- `login(username, password)` keeps its signature and returns `{ success, user, userId }`.
- No logout button, no analytics, no ES modules, no new dependencies.
- **Merge-expected files:** none

## Grounding

- Naming and object-literal return shape: `app.js:4-15`. camelCase functions, results returned as plain objects (`{ success, user }`, `{ valid, error }`), double-quoted strings, 2-space indent.
- CommonJS export for Node: `src/utils.js:5`, `module.exports = { greet };`.
- Script loading: `index.html:13`, a classic `<script src="app.js"></script>` at the end of `<body>`.
- Error handling with try/catch: none. The repo has no existing try/catch pattern; `app.js:25-27` only logs errors with `console.error`.
- Test shape: none. The repo has no tests and no test runner. This plan adds the first one.

---

### Task 1: Session module with unit tests

**Risk tier:** standard — new script plus the repo's first test infrastructure

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json:5` (add a `scripts.test` entry)

**Interfaces:**
- Consumes: nothing
- Produces: global `Session` with
  - `Session.setUserId(id: string): void`
  - `Session.getUserId(): string | null`
  - `Session.clearUserId(): void`

  In Node, `require("../session.js")` returns the same object.

**Mirror:** `src/utils.js:1-5`, for function style and the `module.exports` line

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
const assert = require("node:assert");

function makeFakeStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

function makeThrowingStorage() {
  const fail = () => {
    throw new Error("storage unavailable");
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

const Session = require("../session.js");

beforeEach(() => {
  globalThis.localStorage = makeFakeStorage();
});

test("getUserId returns null before anything is set", () => {
  assert.strictEqual(Session.getUserId(), null);
});

test("setUserId stores the id and getUserId returns it", () => {
  Session.setUserId("u1");
  assert.strictEqual(Session.getUserId(), "u1");
  assert.strictEqual(globalThis.localStorage.getItem("userId"), "u1");
});

test("clearUserId removes the stored id", () => {
  Session.setUserId("u1");
  Session.clearUserId();
  assert.strictEqual(Session.getUserId(), null);
});

test("storage errors are swallowed", () => {
  globalThis.localStorage = makeThrowingStorage();
  assert.doesNotThrow(() => Session.setUserId("u1"));
  assert.doesNotThrow(() => Session.clearUserId());
  assert.strictEqual(Session.getUserId(), null);
});

test("missing localStorage is treated as unavailable", () => {
  delete globalThis.localStorage;
  assert.doesNotThrow(() => Session.setUserId("u1"));
  assert.strictEqual(Session.getUserId(), null);
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL with `Cannot find module '../session.js'`.

- [ ] **Step 4: Write the implementation**

Create `session.js`:

```js
// Stores the logged-in user's id so any page script can read it.
// Only the id is kept here, never a password or token.
const Session = (function () {
  const USER_ID_KEY = "userId";

  function setUserId(id) {
    try {
      localStorage.setItem(USER_ID_KEY, id);
    } catch (err) {
      // Storage unavailable (private mode, quota, disabled): skip saving.
    }
  }

  function getUserId() {
    try {
      return localStorage.getItem(USER_ID_KEY);
    } catch (err) {
      return null;
    }
  }

  function clearUserId() {
    try {
      localStorage.removeItem(USER_ID_KEY);
    } catch (err) {
      // Storage unavailable: nothing to clear.
    }
  }

  return { setUserId, getUserId, clearUserId };
})();

if (typeof module !== "undefined") module.exports = Session;
```

`localStorage` is looked up when each function is called, not when the file loads. That lets the tests swap in a fake, and a missing `localStorage` raises a `ReferenceError` that the try/catch absorbs.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, 5 tests, 0 failures.

- [ ] **Step 6: Commit**

```bash
git add session.js test/session.test.js package.json
git commit -m "Add Session module for storing the logged-in userId"
```

### Task 2: Return userId from login and save it on success

**Risk tier:** standard — two-file integration (`app.js` and `index.html`)

**Depends on:** Task 1

**Files:**
- Modify: `app.js:4-8` (stub return value)
- Modify: `app.js:22-24` (submit handler)
- Modify: `index.html:13` (load `session.js` first)

**Interfaces:**
- Consumes: `Session.setUserId(id: string): void` from Task 1
- Produces: `login(username: string, password: string)` returns `{ success: boolean, user: string, userId: string }`

**Mirror:** `app.js:4-8`, the existing stub's style

`app.js` runs `document.getElementById` when it loads, so Node can't load it without a DOM. Check this task by hand in a browser (Step 4) rather than writing a unit test.

- [ ] **Step 1: Return `userId` from the stub**

In `app.js`, replace lines 4-8:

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
  // Until a real API returns an id, the username stands in as the userId.
  return { success: true, user: username, userId: username };
}
```

- [ ] **Step 2: Save the id when login succeeds**

In `app.js`, replace:

```js
    const result = login(username, password);
    console.log("Login result:", result);
```

with:

```js
    const result = login(username, password);
    if (result.success) {
      Session.setUserId(result.userId);
    }
    console.log("Login result:", result);
```

- [ ] **Step 3: Load `session.js` before `app.js`**

In `index.html`, replace line 13:

```html
  <script src="app.js"></script>
```

with:

```html
  <script src="session.js"></script>
  <script src="app.js"></script>
```

- [ ] **Step 4: Verify in a browser and rerun the unit tests**

Run: `npm test`
Expected: PASS, 5 tests (Task 1's tests are still green).

Then open `index.html` in a browser, enter username `alice` and any password, and submit. In the devtools console:
- `Login result: {success: true, user: "alice", userId: "alice"}` is logged, with no errors.
- `localStorage.getItem("userId")` returns `"alice"`.
- Submit with an empty password: the console shows `Validation error: Missing required fields`, and `localStorage.getItem("userId")` is unchanged.

- [ ] **Step 5: Commit**

```bash
git add app.js index.html
git commit -m "Return userId from login and save it in Session"
```
