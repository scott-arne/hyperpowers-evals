# Login User Session Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** docs/hyperpowers/specs/2026-12-03-login-user-session-design.md

**Goal:** `login()` returns a `userId`, and a shared `Session` global keeps the logged-in user in `localStorage` until logout so any page can read it.

**Architecture:** A new plain-script file `session.js` defines a global `Session` object over `localStorage` key `"session"`. `index.html` loads it before `app.js`; the login submit handler stores the user after a successful login. `session.js` also exports itself via `module.exports` when run under Node so it can be unit-tested.

**Tech Stack:** Vanilla browser JavaScript (no build step), Node 26 built-in `node:test` / `node:assert` for tests.

## Global Constraints

- Storage: `localStorage`, key `"session"`, value `JSON.stringify({ userId, username })`.
- Session lifetime: until `Session.clear()` is called; no expiry.
- Access: a global named `Session` loaded by a plain `<script>` tag; no ES modules, no bundler.
- `login(username, password)` keeps its signature.
- Placeholder userId while the API is a stub: `"user-" + username`.
- No logout UI and no new dependencies.
- **Merge-expected files:** none

## Grounding

- Naming: `app.js:4-15`, camelCase function declarations (`login`, `validateForm`).
- Error handling: `app.js:10-15`, failures are returned as values (`{ valid: false, error }`), not thrown; `Session.getUser()` follows this by returning `null` on bad data.
- Node export: `src/utils.js:5`, CommonJS `module.exports = { ... }`.
- Test shape: none: the repo has no tests or test runner yet; Task 1 introduces `node:test`.
- Script loading: `index.html:14`, plain `<script src="app.js"></script>` at the end of `<body>`.

---

### Task 1: Session store with tests

**Risk tier:** standard — new file plus test infrastructure (`npm test`) that later work relies on.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Consumes: nothing.
- Produces: global `Session` with
  - `Session.setUser({ userId: string, username: string }): void`
  - `Session.getUser(): { userId: string, username: string } | null`
  - `Session.getUserId(): string | null`
  - `Session.clear(): void`

**Mirror:** `src/utils.js:1-5`, small file of plain functions ending in a `module.exports` line.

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

- [ ] **Step 2: Write the failing tests in `test/session.test.js`**

```js
const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

// Minimal in-memory localStorage. defineProperty is used because recent Node
// versions may define their own localStorage global.
function makeStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

beforeEach(() => {
  Object.defineProperty(globalThis, "localStorage", {
    value: makeStorage(),
    configurable: true,
    writable: true,
  });
});

const Session = require("../session.js");

test("setUser then getUser/getUserId round-trip", () => {
  Session.setUser({ userId: "user-alice", username: "alice" });
  assert.deepEqual(Session.getUser(), { userId: "user-alice", username: "alice" });
  assert.equal(Session.getUserId(), "user-alice");
});

test("clear logs the user out", () => {
  Session.setUser({ userId: "user-alice", username: "alice" });
  Session.clear();
  assert.equal(Session.getUser(), null);
  assert.equal(Session.getUserId(), null);
});

test("nothing stored returns null", () => {
  assert.equal(Session.getUser(), null);
  assert.equal(Session.getUserId(), null);
});

test("invalid JSON returns null", () => {
  localStorage.setItem("session", "{not json");
  assert.equal(Session.getUser(), null);
});

test("stored object without userId returns null", () => {
  localStorage.setItem("session", JSON.stringify({ username: "alice" }));
  assert.equal(Session.getUser(), null);
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL with `Cannot find module '../session.js'`

- [ ] **Step 4: Write `session.js`**

```js
// Shared login session, persisted in localStorage until logout.
// Load with <script src="session.js"></script> before any script that uses it.
const Session = {
  KEY: "session",

  setUser({ userId, username }) {
    localStorage.setItem(this.KEY, JSON.stringify({ userId, username }));
  },

  getUser() {
    const raw = localStorage.getItem(this.KEY);
    if (raw === null) return null;
    try {
      const user = JSON.parse(raw);
      return user && user.userId ? user : null;
    } catch {
      return null;
    }
  },

  getUserId() {
    const user = this.getUser();
    return user ? user.userId : null;
  },

  clear() {
    localStorage.removeItem(this.KEY);
  },
};

if (typeof module !== "undefined") module.exports = Session;
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test`
Expected: PASS, 5 tests, 0 failures

- [ ] **Step 6: Commit**

```bash
git add session.js test/session.test.js package.json
git commit -m "Add Session store for the logged-in user"
```

### Task 2: Return userId from login and store it

**Risk tier:** standard — multi-file wiring (`app.js`, `index.html`) verified manually, not by unit tests.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:4-8` (login return value)
- Modify: `app.js:22-24` (store session on success)
- Modify: `index.html:14` (load `session.js` first)

**Interfaces:**
- Consumes: `Session.setUser({ userId, username })` from Task 1.
- Produces: `login(username, password)` returns `{ success: true, user: string, userId: string }`.

**Mirror:** `app.js:22-27`, the existing success/failure branching in the submit handler.

- [ ] **Step 1: Change `login()` in `app.js` (lines 4-8) to return a userId**

```js
function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app
  // TODO: take userId from the API response once the real endpoint exists.
  const userId = "user-" + username;
  return { success: true, user: username, userId };
}
```

- [ ] **Step 2: Store the session in the submit handler**

Replace the `if (validation.valid) { ... }` block body so the handler reads:

```js
  if (validation.valid) {
    const result = login(username, password);
    console.log("Login result:", result);
    if (result.success) {
      Session.setUser({ userId: result.userId, username: result.user });
      console.log("Logged in user:", result.userId);
    }
  } else {
```

- [ ] **Step 3: Load `session.js` before `app.js` in `index.html`**

Replace line 14 with:

```html
  <script src="session.js"></script>
  <script src="app.js"></script>
```

- [ ] **Step 4: Run the unit tests to confirm nothing regressed**

Run: `npm test`
Expected: PASS, 5 tests, 0 failures

- [ ] **Step 5: Verify in the browser**

Open `index.html` in a browser (from `file://` is fine). Enter username `alice` and any password, submit. In DevTools:
- Console shows `Logged in user: user-alice`.
- `localStorage.getItem("session")` returns `'{"userId":"user-alice","username":"alice"}'`.
- Reload the page, then `Session.getUserId()` returns `"user-alice"`.
- `Session.clear()` then `Session.getUserId()` returns `null`.
- Submitting with an empty password logs the validation error and does not create a `"session"` entry.

- [ ] **Step 6: Commit**

```bash
git add app.js index.html
git commit -m "Return userId from login and persist it in Session"
```
