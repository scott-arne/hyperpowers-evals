# Session userId Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-11-20-session-userid-design.md`

**Goal:** Store the logged-in user's ID in localStorage after a successful login so any part of the webapp can read it until logout.

**Architecture:** A new classic script `session.js` exposes a `Session` global with `setUserId`, `getUserId`, and `clearUserId`. It is also exported through `module.exports` so Node can unit test it. `app.js` stores the `userId` returned by the stubbed `login()` on success and gains a `logout()` function. `index.html` loads `session.js` before `app.js`.

**Tech Stack:** Plain browser JavaScript (classic `<script>` tags, no bundler), Node's built-in `node:test` and `node:assert` (Node v26 is installed here; `node --test` needs Node 18+).

## Global Constraints

- No new dependencies. `package.json` gains only `"scripts": { "test": "node --test" }`.
- `login(username, password)` keeps its signature. No `userId` parameter.
- Storage key is exactly `"session.userId"`.
- Storage failures degrade to "logged out" (`getUserId()` returns `null`) and never throw. Invalid input to `setUserId` throws `TypeError`.
- `session.js` creates no global other than `Session`.
- No logout button or other UI, no login history, no backend.
- **Merge-expected files:** none

## Grounding

- Module export (Node side): `src/utils.js:1-5`: one plain function plus `module.exports = { ... }` at the bottom. `session.js` follows CommonJS the same way but guards the export so it also runs in a browser.
- Browser script loading: `index.html:13`: classic `<script src="app.js"></script>` at the end of `<body>`.
- Login stub and its return shape: `app.js:4-8`.
- Submit handler control flow: `app.js:17-28`: validate, call `login`, `console.log` the result.
- Naming: camelCase functions and `UPPER_SNAKE` module constants (`app.js:2`, `app.js:4`, `app.js:10`).
- Error handling: `app.js:10-15` returns `{ valid, error }` objects rather than throwing. There is no existing try/catch pattern. `none: no existing pattern for swallowing storage exceptions`; the spec defines it.
- Test shape: `none: no tests or test runner exist in this repo`. Task 1 sets up `node --test`.

---

### Task 1: Session module with unit tests

**Risk tier:** standard — creates a new script, a test harness, and the `package.json` test script.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Consumes: nothing.
- Produces: global `Session` (browser) / `module.exports` (Node), an object with:
  - `setUserId(id: string): void`: throws `TypeError` unless `id` is a non-empty string.
  - `getUserId(): string | null`
  - `clearUserId(): void`

**Mirror:** `src/utils.js:1-5`, CommonJS export at the bottom of the file.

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
const Session = require("../session.js");

function makeFakeStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

function makeThrowingStorage() {
  const fail = () => {
    throw new Error("storage blocked");
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

beforeEach(() => {
  globalThis.localStorage = makeFakeStorage();
});

test("getUserId returns null when nothing is stored", () => {
  assert.strictEqual(Session.getUserId(), null);
});

test("setUserId then getUserId returns the stored id", () => {
  Session.setUserId("u1");
  assert.strictEqual(Session.getUserId(), "u1");
  assert.strictEqual(globalThis.localStorage.getItem("session.userId"), "u1");
});

test("clearUserId removes the stored id", () => {
  Session.setUserId("u1");
  Session.clearUserId();
  assert.strictEqual(Session.getUserId(), null);
});

test("setUserId rejects empty and non-string ids", () => {
  assert.throws(() => Session.setUserId(""), TypeError);
  assert.throws(() => Session.setUserId(null), TypeError);
  assert.throws(() => Session.setUserId(42), TypeError);
  assert.strictEqual(Session.getUserId(), null);
});

test("storage errors are swallowed and read as logged out", () => {
  globalThis.localStorage = makeThrowingStorage();
  assert.doesNotThrow(() => Session.setUserId("u1"));
  assert.doesNotThrow(() => Session.clearUserId());
  assert.strictEqual(Session.getUserId(), null);
});

test("missing localStorage reads as logged out", () => {
  delete globalThis.localStorage;
  assert.strictEqual(Session.getUserId(), null);
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL with `Cannot find module '../session.js'`.

- [ ] **Step 4: Write the implementation**

Create `session.js` at the repo root:

```js
// Stores the logged-in user's ID in localStorage until logout.
// Classic script: exposes a global `Session` in the browser and
// module.exports in Node (for tests).
(function () {
  const STORAGE_KEY = "session.userId";

  function setUserId(id) {
    if (typeof id !== "string" || id === "") {
      throw new TypeError("userId must be a non-empty string");
    }
    try {
      globalThis.localStorage.setItem(STORAGE_KEY, id);
    } catch (e) {
      // Storage unavailable: behave as logged out rather than break login.
    }
  }

  function getUserId() {
    try {
      const id = globalThis.localStorage.getItem(STORAGE_KEY);
      return typeof id === "string" && id !== "" ? id : null;
    } catch (e) {
      return null;
    }
  }

  function clearUserId() {
    try {
      globalThis.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // Storage unavailable: nothing to clear.
    }
  }

  const Session = { setUserId, getUserId, clearUserId };

  globalThis.Session = Session;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = Session;
  }
})();
```

Note: `globalThis.localStorage` being undefined makes `.getItem` throw a `TypeError` inside the `try`, which is how the "missing localStorage" case returns `null`.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, 6 tests, 0 failures.

- [ ] **Step 6: Commit**

```bash
git add session.js test/session.test.js package.json
git commit -m "Add Session module for storing the logged-in userId"
```

---

### Task 2: Wire Session into the login flow

**Risk tier:** standard — changes the login submit flow across `app.js` and `index.html`.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:4-8` (login stub), `app.js:22-24` (submit handler), and append `logout()`
- Modify: `index.html:13` (script tags)

**Interfaces:**
- Consumes: global `Session.setUserId(id: string)` and `Session.clearUserId()` from Task 1.
- Produces: `login(username, password)` returns `{ success: boolean, user: string, userId: string }`; global `logout(): void`.

**Mirror:** `app.js:17-28`, existing handler structure; keep its `console.log`.

`app.js` touches the DOM when it loads, so it has no unit test (the spec says so). This task is checked by `npm test` still passing plus a manual browser check.

- [ ] **Step 1: Return a placeholder userId from the login stub**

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
  // userId is a placeholder until the real API supplies one.
  return { success: true, user: username, userId: "user-" + username };
}
```

- [ ] **Step 2: Store the userId on successful login**

In the submit handler, replace:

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

- [ ] **Step 3: Add `logout()`**

Insert after `validateForm` (after the closing `}` currently on line 15) and before the `document.getElementById("login-form")` line:

```js

function logout() {
  Session.clearUserId();
}
```

- [ ] **Step 4: Load `session.js` before `app.js`**

In `index.html`, replace line 13:

```html
  <script src="app.js"></script>
```

with:

```html
  <script src="session.js"></script>
  <script src="app.js"></script>
```

- [ ] **Step 5: Confirm the unit tests still pass**

Run: `npm test`
Expected: PASS, 6 tests, 0 failures.

- [ ] **Step 6: Manual browser check**

1. Open `index.html` directly from disk (`open index.html` on macOS).
2. In devtools, run `localStorage.removeItem("session.userId")`.
3. Enter username `alice` and any password, then submit.
4. Run `localStorage.getItem("session.userId")`. Expected: `"user-alice"`.
5. Run `Session.getUserId()`. Expected: `"user-alice"`.
6. Run `logout()`, then `Session.getUserId()`. Expected: `null`.
7. Submit with an empty username. Expected: console shows `Validation error: Missing required fields` and nothing is stored.

If no browser is available (e.g. a headless subagent), report this step as not performed instead of claiming it passed.

- [ ] **Step 7: Commit**

```bash
git add app.js index.html
git commit -m "Store userId in Session after successful login; add logout()"
```
