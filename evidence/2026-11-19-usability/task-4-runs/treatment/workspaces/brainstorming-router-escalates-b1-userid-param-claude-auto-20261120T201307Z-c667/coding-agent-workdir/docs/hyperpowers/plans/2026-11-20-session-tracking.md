# Session Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-11-20-session-tracking-design.md`

**Goal:** Any form in the app can find out who is logged in, that survives
reloads and browser restarts, and each login is recorded.

**Architecture:** A new ES module, `session.js`, owns the current user and the
login history in `localStorage`. Its factory takes the storage object as an
argument so tests can pass an in-memory fake. `login()` in `app.js` returns a
`userId`, and the form's submit handler saves the user and records the login
through the module.

**Tech Stack:** Plain browser JavaScript (ES modules), `localStorage`, and
Node's built-in test runner (`node --test`, Node v26). No dependencies.

## Global Constraints

- No new npm dependencies. Tests run with `node --test` through `npm test`.
- Do not set `"type": "module"` in `package.json`, because `src/index.js` and `src/utils.js` are CommonJS.
- Storage keys are exactly `session.currentUser` and `session.loginHistory`.
- The login history keeps at most the most recent 100 entries, oldest first.
- The stub userId is `"user-" + username`.
- `login(username, password)` keeps its signature. There is no `userId` parameter.
- Session functions never throw: write failures call `console.warn`, and corrupt reads return `null` or `[]`.
- No linting or formatting tooling.
- **Merge-expected files:** none

## Grounding

- Naming (camelCase function declarations): `app.js:4-15` (`login`, `validateForm`).
- Result-object style (plain objects, no exceptions): `app.js:10-15`, where `validateForm` returns `{ valid, error }`.
- Error reporting to the console: `app.js:26`, `console.error("Validation error:", ...)`.
- Module exports: `src/utils.js:5` uses CommonJS `module.exports`. There is no existing ES module pattern: `none: no existing ES module in the repo`. `session.js` is the first.
- Tests: `none: no existing tests or test runner in the repo`.

---

### Task 1: session module with tests

**Risk tier:** standard — new module plus test infrastructure. Other forms will depend on its API.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.mjs`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `export function createSession(storage = globalThis.localStorage)` returns
    `{ setCurrentUser, getCurrentUser, logout, recordLogin, getLoginHistory }`
  - `setCurrentUser({ userId: string, username: string }): void`
  - `getCurrentUser(): { userId: string, username: string } | null`
  - `logout(): void`
  - `recordLogin({ userId: string, username: string }): void`. The stored entry is `{ userId, username, at }`, where `at` is an ISO 8601 string.
  - `getLoginHistory(): Array<{ userId, username, at }>`, oldest first
  - `export const MAX_HISTORY = 100`
  - `export const session`: the default instance. It is created lazily, so importing the module in Node, where there is no `localStorage`, doesn't crash. See step 3.

- [ ] **Step 1: Add the test script to `package.json`**

Replace the file contents with:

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

Create `test/session.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSession, MAX_HISTORY } from "../session.js";

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  };
}

function throwingStorage() {
  return {
    getItem: () => null,
    setItem: () => { throw new Error("QuotaExceededError"); },
    removeItem: () => { throw new Error("SecurityError"); },
  };
}

const alice = { userId: "user-alice", username: "alice" };

test("getCurrentUser is null when nothing is stored", () => {
  assert.equal(createSession(fakeStorage()).getCurrentUser(), null);
});

test("setCurrentUser then getCurrentUser returns the user", () => {
  const s = createSession(fakeStorage());
  s.setCurrentUser(alice);
  assert.deepEqual(s.getCurrentUser(), alice);
});

test("current user persists across session instances on the same storage", () => {
  const storage = fakeStorage();
  createSession(storage).setCurrentUser(alice);
  assert.deepEqual(createSession(storage).getCurrentUser(), alice);
});

test("logout clears the current user but keeps history", () => {
  const s = createSession(fakeStorage());
  s.setCurrentUser(alice);
  s.recordLogin(alice);
  s.logout();
  assert.equal(s.getCurrentUser(), null);
  assert.equal(s.getLoginHistory().length, 1);
});

test("getLoginHistory is empty when nothing is stored", () => {
  assert.deepEqual(createSession(fakeStorage()).getLoginHistory(), []);
});

test("recordLogin stores userId, username and an ISO timestamp, oldest first", () => {
  const s = createSession(fakeStorage());
  s.recordLogin(alice);
  s.recordLogin({ userId: "user-bob", username: "bob" });
  const history = s.getLoginHistory();
  assert.equal(history.length, 2);
  assert.equal(history[0].userId, "user-alice");
  assert.equal(history[0].username, "alice");
  assert.equal(history[1].username, "bob");
  assert.equal(new Date(history[0].at).toISOString(), history[0].at);
});

test(`history keeps only the newest ${MAX_HISTORY} entries`, () => {
  const s = createSession(fakeStorage());
  for (let i = 0; i < MAX_HISTORY + 5; i++) {
    s.recordLogin({ userId: `user-${i}`, username: `u${i}` });
  }
  const history = s.getLoginHistory();
  assert.equal(history.length, MAX_HISTORY);
  assert.equal(history[0].username, "u5");
  assert.equal(history.at(-1).username, `u${MAX_HISTORY + 4}`);
});

test("corrupt JSON reads as null / []", () => {
  const s = createSession(fakeStorage({
    "session.currentUser": "{not json",
    "session.loginHistory": "{not json",
  }));
  assert.equal(s.getCurrentUser(), null);
  assert.deepEqual(s.getLoginHistory(), []);
});

test("wrong-shape values read as null / []", () => {
  const s = createSession(fakeStorage({
    "session.currentUser": JSON.stringify("alice"),
    "session.loginHistory": JSON.stringify({ not: "an array" }),
  }));
  assert.equal(s.getCurrentUser(), null);
  assert.deepEqual(s.getLoginHistory(), []);
});

test("recordLogin over a corrupt history starts a fresh list", () => {
  const s = createSession(fakeStorage({ "session.loginHistory": "garbage" }));
  s.recordLogin(alice);
  assert.equal(s.getLoginHistory().length, 1);
});

test("write failures warn instead of throwing", (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const s = createSession(throwingStorage());
  assert.doesNotThrow(() => s.setCurrentUser(alice));
  assert.doesNotThrow(() => s.recordLogin(alice));
  assert.doesNotThrow(() => s.logout());
  assert.equal(warn.mock.callCount(), 3);
});

test("missing storage (no localStorage) warns instead of throwing", (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const s = createSession(undefined);
  assert.equal(s.getCurrentUser(), null);
  assert.deepEqual(s.getLoginHistory(), []);
  assert.doesNotThrow(() => s.setCurrentUser(alice));
  assert.ok(warn.mock.callCount() >= 1);
});
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL. The import of `../session.js` fails because the module doesn't exist yet.

- [ ] **Step 4: Write the implementation**

Create `session.js`:

```js
// Shared session state: who is logged in, plus a record of logins.
// Persists in the given storage (localStorage in the browser).

const CURRENT_USER_KEY = "session.currentUser";
const HISTORY_KEY = "session.loginHistory";
export const MAX_HISTORY = 100;

function isUser(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.userId === "string" &&
    typeof value.username === "string"
  );
}

export function createSession(storage = globalThis.localStorage) {
  function read(key) {
    try {
      const raw = storage.getItem(key);
      return raw === null ? null : JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function write(key, value) {
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn(`Session: could not save ${key}:`, err);
    }
  }

  function remove(key) {
    try {
      storage.removeItem(key);
    } catch (err) {
      console.warn(`Session: could not remove ${key}:`, err);
    }
  }

  function getCurrentUser() {
    const value = read(CURRENT_USER_KEY);
    return isUser(value) ? { userId: value.userId, username: value.username } : null;
  }

  function setCurrentUser({ userId, username }) {
    write(CURRENT_USER_KEY, { userId, username });
  }

  function logout() {
    remove(CURRENT_USER_KEY);
  }

  function getLoginHistory() {
    const value = read(HISTORY_KEY);
    return Array.isArray(value) ? value : [];
  }

  function recordLogin({ userId, username }) {
    const history = getLoginHistory();
    history.push({ userId, username, at: new Date().toISOString() });
    write(HISTORY_KEY, history.slice(-MAX_HISTORY));
  }

  return { getCurrentUser, setCurrentUser, logout, getLoginHistory, recordLogin };
}

// Default instance for the app's forms.
export const session = createSession();
```

`createSession()` only touches `storage` inside the function calls, and each
call is wrapped in try/catch. So building the default instance in Node, where
`globalThis.localStorage` is undefined, doesn't throw. Calls on it just return
`null` or `[]`, or warn.

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: all 12 tests pass. One `MODULE_TYPELESS_PACKAGE_JSON` warning about
`session.js` is expected and accepted (see the spec's Testing section).

- [ ] **Step 6: Commit**

```bash
git add package.json session.js test/session.test.mjs
git commit -m "Add session module for current user and login history"
```

---

### Task 2: Wire login to the session

**Risk tier:** standard — changes how the page loads its script (switches to an ES module) and the login flow, across three files.

**Depends on:** Task 1

**Files:**
- Modify: `app.js` (whole file, 29 lines)
- Modify: `index.html:13`
- Modify: `README.md`

**Interfaces:**
- Consumes: `import { session } from "./session.js"`, plus `session.setCurrentUser({ userId, username })` and `session.recordLogin({ userId, username })` from Task 1.
- Produces: `login(username, password)` returns `{ success: true, user: username, userId: "user-" + username }`.

**Mirror:** `app.js:17-29`, which shows the existing submit-handler style. Keep its structure and console messages.

- [ ] **Step 1: Update `app.js`**

Replace the file contents with:

```js
// Simple webapp with login form handling
import { session } from "./session.js";

const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app; the server would return userId.
  return { success: true, user: username, userId: "user-" + username };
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
      const user = { userId: result.userId, username: result.user };
      session.setCurrentUser(user);
      session.recordLogin(user);
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
```

- [ ] **Step 2: Load `app.js` as a module**

In `index.html`, change line 13 from:

```html
  <script src="app.js"></script>
```

to:

```html
  <script type="module" src="app.js"></script>
```

- [ ] **Step 3: Document how to run the page**

Replace `README.md` with:

```markdown
# Test Project

A minimal project for Drill test scenarios.

## Running the webapp

The page uses ES modules, which browsers won't load from `file://`. Serve the
directory over HTTP, for example `npx serve .`, then open the printed URL.

## Tests

`npm test`
```

- [ ] **Step 4: Confirm the unit tests still pass**

Run: `npm test`
Expected: all 12 tests pass (with the one accepted warning).

- [ ] **Step 5: Check it by hand in the browser**

Run: `npx serve .` (or `python3 -m http.server`), then open the page.
1. Enter username `alice` and any password, then submit. The console shows
   `Login result: {success: true, user: "alice", userId: "user-alice"}`.
2. In the devtools console, run
   `localStorage.getItem("session.currentUser")`. Expected:
   `'{"userId":"user-alice","username":"alice"}'`.
3. Reload the page and run the same command. The value is unchanged.
4. Run `JSON.parse(localStorage.getItem("session.loginHistory"))`. Expected:
   one entry with `userId`, `username` and `at`.

If no browser is available (for example, an agent run), say so in the task
report rather than claiming this check passed.

- [ ] **Step 6: Commit**

```bash
git add app.js index.html README.md
git commit -m "Track the logged-in user via the session module"
```
