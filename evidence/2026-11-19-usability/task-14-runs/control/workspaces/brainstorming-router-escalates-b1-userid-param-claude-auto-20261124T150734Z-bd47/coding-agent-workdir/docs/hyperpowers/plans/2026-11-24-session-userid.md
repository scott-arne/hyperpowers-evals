# Session userId Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-11-24-session-userid-design.md`

**Goal:** After a successful login, store the server-provided userId in `sessionStorage` through a shared `Session` object that any form can read.

**Architecture:** A new classic script, `session.js`, defines a global `Session` with `setUserId`, `getUserId` and `clearUserId`, and is the only code that touches `sessionStorage`. `login()` in `app.js` returns a `userId`, and the submit handler stores it through `Session`. `index.html` loads `session.js` before `app.js`.

**Tech Stack:** Plain browser JavaScript (no build step), Node's built-in test runner (`node --test`, `node:assert/strict`). Local Node is v26.

## Global Constraints

- No dependencies: `package.json` gains no `dependencies` or `devDependencies`.
- `session.js` loads with a classic `<script>` tag. No ES modules, no bundler.
- The storage key is exactly `"userId"`.
- Only `session.js` touches `sessionStorage`.
- Test command: `npm test`, defined as `"test": "node --test"`.
- **Merge-expected files:** none

## Grounding

- Naming and style: `app.js:4-15`, camelCase function declarations, `const`, double quotes, semicolons.
- Result objects: `app.js:7` and `app.js:12`, plain objects such as `{ success: true, user: username }` and `{ valid: false, error: "..." }`.
- Error handling: `app.js:24-27`, failures are reported with `console.error` and execution continues.
- CommonJS export for Node: `src/utils.js:5`, `module.exports = { greet };`.
- Script loading: `index.html:13`, `<script src="app.js"></script>` at the end of `<body>`.
- Tests: none. The repo has no tests or test runner yet. Task 1 adds the first one.
- Node 26 defines `globalThis.sessionStorage` as a configurable getter/setter. Tests replace it with `Object.defineProperty` and restore the original descriptor afterwards (checked with `node -e` on 2026-11-24).

---

### Task 1: `Session` module with unit tests

**Risk tier:** standard — new shared module plus the repo's first test setup.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add `scripts`)

**Interfaces:**
- Consumes: nothing.
- Produces: global `Session` (and `module.exports = Session` under Node) with:
  - `Session.setUserId(id: string): boolean` — `true` on success, `false` if storage throws.
  - `Session.getUserId(): string | null` — `null` when nothing is stored or storage throws.
  - `Session.clearUserId(): void` — never throws.

**Mirror:** `src/utils.js:5` for the CommonJS export.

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

const original = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");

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

const Session = require("../session.js");

test.beforeEach(() => {
  installStorage(fakeStorage());
});

test.afterEach(() => {
  if (original) {
    Object.defineProperty(globalThis, "sessionStorage", original);
  } else {
    delete globalThis.sessionStorage;
  }
});

test("setUserId then getUserId returns the same ID", () => {
  assert.equal(Session.setUserId("user-42"), true);
  assert.equal(Session.getUserId(), "user-42");
});

test("setUserId stores under the userId key", () => {
  Session.setUserId("user-42");
  assert.equal(globalThis.sessionStorage.getItem("userId"), "user-42");
});

test("getUserId returns null when nothing is stored", () => {
  assert.equal(Session.getUserId(), null);
});

test("clearUserId removes a stored ID", () => {
  Session.setUserId("user-42");
  Session.clearUserId();
  assert.equal(Session.getUserId(), null);
});

test("throwing storage: setUserId returns false", () => {
  installStorage(throwingStorage());
  assert.equal(Session.setUserId("user-42"), false);
});

test("throwing storage: getUserId returns null", () => {
  installStorage(throwingStorage());
  assert.equal(Session.getUserId(), null);
});

test("throwing storage: clearUserId does not throw", () => {
  installStorage(throwingStorage());
  assert.doesNotThrow(() => Session.clearUserId());
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL with `Cannot find module '../session.js'`.

- [ ] **Step 4: Write `session.js`**

Create `session.js`:

```js
// Stores the logged-in user's ID for the current browser tab.
// All sessionStorage access for the userId goes through this file.
(function (root) {
  const KEY = "userId";

  const Session = {
    setUserId(id) {
      try {
        root.sessionStorage.setItem(KEY, id);
        return true;
      } catch (e) {
        return false;
      }
    },

    getUserId() {
      try {
        return root.sessionStorage.getItem(KEY);
      } catch (e) {
        return null;
      }
    },

    clearUserId() {
      try {
        root.sessionStorage.removeItem(KEY);
      } catch (e) {
        // Storage unavailable: nothing to clear.
      }
    },
  };

  root.Session = Session;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = Session;
  }
})(globalThis);
```

`root.sessionStorage` is read on every call, so tests can swap storage after the module loads.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: 7 tests pass, 0 fail.

- [ ] **Step 6: Commit**

```bash
git add package.json session.js test/session.test.js
git commit -m "Add Session module for storing the userId in sessionStorage"
```

---

### Task 2: Store the userId on login

**Risk tier:** standard — changes the login flow across two files and is checked manually in a browser.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:4-8` (`login`) and `app.js:23-25` (submit handler success branch)
- Modify: `index.html:13`

**Interfaces:**
- Consumes: global `Session.setUserId(id: string): boolean` from Task 1.
- Produces: `login(username, password)` returns `{ success: true, user: username, userId: string }`.

**Mirror:** `app.js:24-27` for the `console.log` / `console.error` reporting style.

- [ ] **Step 1: Load `session.js` before `app.js`**

In `index.html`, replace line 13:

```html
  <script src="app.js"></script>
```

with:

```html
  <script src="session.js"></script>
  <script src="app.js"></script>
```

- [ ] **Step 2: Return a userId from `login()`**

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
  // Placeholder ID until the API response supplies the real userId.
  const userId = "stub-" + username;
  return { success: true, user: username, userId };
}
```

- [ ] **Step 3: Store the userId after a successful login**

In `app.js`, replace:

```js
    const result = login(username, password);
    console.log("Login result:", result);
```

with:

```js
    const result = login(username, password);
    console.log("Login result:", result);
    if (result.success && typeof result.userId === "string" && result.userId !== "") {
      if (!Session.setUserId(result.userId)) {
        console.error("Could not store userId: sessionStorage unavailable");
      }
    } else {
      console.error("Login did not return a userId; nothing stored");
    }
```

A failed login does not call `Session.clearUserId()`, so any previously stored ID stays.

- [ ] **Step 4: Run the unit tests**

Run: `npm test`
Expected: 7 tests pass, 0 fail (no regressions; `app.js` is not unit-tested).

- [ ] **Step 5: Manual browser check**

1. Open `index.html` directly from disk in a browser, enter username `alice` and any password, and submit.
2. In the console, run `sessionStorage.getItem("userId")`. Expected: `"stub-alice"`.
3. Reload the page and run it again. Expected: `"stub-alice"`.
4. Open `index.html` in a new tab and run it there. Expected: `null`.
5. Confirm the console shows no errors from steps 1–3.

If a browser is not available to the implementer, report this step as not run. Do not mark it done.

- [ ] **Step 6: Commit**

```bash
git add app.js index.html
git commit -m "Store the userId from login in the session"
```
