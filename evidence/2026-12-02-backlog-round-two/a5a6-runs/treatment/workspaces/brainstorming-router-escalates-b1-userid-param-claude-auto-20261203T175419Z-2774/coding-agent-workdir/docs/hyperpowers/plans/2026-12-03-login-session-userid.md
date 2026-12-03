# Login Session userId Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-03-login-session-userid-design.md`

**Goal:** Persist the logged-in userId in localStorage until logout, through a `session.js` module the whole browser app can import.

**Architecture:** A new ES module `session.js` owns the `app.userId` storage key, with storage injected through `createSession(storage)`. `login()` in `app.js` returns `{ success, userId }` and the submit handler saves or clears the id through `session.js`. `index.html` loads `app.js` as a module.

**Tech Stack:** Plain browser JavaScript (ES modules), Node 26 built-in `node:test` / `node:assert` for tests. No dependencies.

## Global Constraints

- Storage key is exactly `app.userId`.
- `login(username, password)` keeps its signature; returns `{ success, userId }`.
- No new npm dependencies. Test command is `"test": "node --test"` in `package.json`.
- Storage failures never throw out of `session.js`: `getUserId()` returns `null`, `setUserId` / `clearUserId` `console.warn` and return.
- `src/` (the CommonJS Node entry point) is out of scope; do not touch it.
- Out of scope: logout button/UI, live login-state notifications, server sessions.
- **Merge-expected files:** none

## Grounding

- Naming (camelCase function declarations): `app.js:4-15` (`login`, `validateForm`).
- Error reporting style (console logging, no throws): `app.js:24-26` (`console.log` / `console.error`).
- Module exports: `src/utils.js:1-5` shows CommonJS `module.exports`; `none: no existing ES-module pattern` — the browser code has no modules yet, so `session.js` uses `export` syntax per the spec.
- Test shape: `none: no existing tests or test runner in this repo`.
- Node environment fact (probed 2026-12-03, Node v26.14.0): reading `globalThis.localStorage` without `--localstorage-file` returns `undefined` and prints an ExperimentalWarning, so the default session must look up `globalThis.localStorage` lazily inside each call, never at import time.

---

### Task 1: `session.js` module with tests

**Risk tier:** standard — new module plus new test runner setup.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Consumes: nothing.
- Produces (named exports of `./session.js`):
  - `createSession(storage) -> { setUserId(id): void, getUserId(): string|null, clearUserId(): void, logout(): void }` where `storage` has `getItem(key)`, `setItem(key, value)`, `removeItem(key)`.
  - `setUserId(id): void`, `getUserId(): string|null`, `clearUserId(): void`, `logout(): void` bound to browser `localStorage` (looked up lazily).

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

- [ ] **Step 2: Write the failing tests** in `test/session.test.js`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { createSession } from "../session.js";

function fakeStorage() {
  const data = new Map();
  return {
    data,
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

function throwingStorage() {
  const fail = () => {
    throw new Error("storage unavailable");
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

test("getUserId returns null when nothing is stored", () => {
  const session = createSession(fakeStorage());
  assert.equal(session.getUserId(), null);
});

test("setUserId then getUserId returns the id under key app.userId", () => {
  const storage = fakeStorage();
  const session = createSession(storage);
  session.setUserId("user-123");
  assert.equal(session.getUserId(), "user-123");
  assert.equal(storage.data.get("app.userId"), "user-123");
});

test("clearUserId removes the stored id", () => {
  const session = createSession(fakeStorage());
  session.setUserId("user-123");
  session.clearUserId();
  assert.equal(session.getUserId(), null);
});

test("logout clears the stored id", () => {
  const session = createSession(fakeStorage());
  session.setUserId("user-123");
  session.logout();
  assert.equal(session.getUserId(), null);
});

test("throwing storage never throws out of the module", (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const session = createSession(throwingStorage());
  assert.doesNotThrow(() => session.setUserId("user-123"));
  assert.doesNotThrow(() => session.clearUserId());
  assert.doesNotThrow(() => session.logout());
  assert.equal(session.getUserId(), null);
  assert.ok(warn.mock.callCount() >= 2);
});

test("missing storage (undefined) behaves like unavailable storage", (t) => {
  t.mock.method(console, "warn", () => {});
  const session = createSession(undefined);
  assert.doesNotThrow(() => session.setUserId("user-123"));
  assert.equal(session.getUserId(), null);
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — `Cannot find module` for `../session.js`.

- [ ] **Step 4: Write `session.js`**

```js
// Owns the logged-in user's identity. The only code that touches its storage.
const USER_ID_KEY = "app.userId";

export function createSession(storage) {
  function setUserId(id) {
    try {
      storage.setItem(USER_ID_KEY, String(id));
    } catch (err) {
      console.warn("session: could not save userId", err);
    }
  }

  function getUserId() {
    try {
      return storage.getItem(USER_ID_KEY) ?? null;
    } catch {
      return null;
    }
  }

  function clearUserId() {
    try {
      storage.removeItem(USER_ID_KEY);
    } catch (err) {
      console.warn("session: could not clear userId", err);
    }
  }

  function logout() {
    clearUserId();
  }

  return { setUserId, getUserId, clearUserId, logout };
}

// Looks up localStorage on each call, not at import, so importing this
// module where localStorage is missing (e.g. Node) stays silent.
const browserStorage = {
  getItem: (key) => globalThis.localStorage.getItem(key),
  setItem: (key, value) => globalThis.localStorage.setItem(key, value),
  removeItem: (key) => globalThis.localStorage.removeItem(key),
};

export const { setUserId, getUserId, clearUserId, logout } =
  createSession(browserStorage);
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test`
Expected: 6 tests pass, 0 fail, and no ExperimentalWarning about localStorage in the output.

- [ ] **Step 6: Commit**

```bash
git add session.js test/session.test.js package.json
git commit -m "Add session module for persisting the logged-in userId"
```

---

### Task 2: Wire login and the form to the session

**Risk tier:** standard — multi-file integration (`app.js`, `index.html`) verified manually.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:1-28` (whole file)
- Modify: `index.html:13`

**Interfaces:**
- Consumes: `setUserId(id)`, `clearUserId()` from `./session.js` (Task 1).
- Produces: `login(username, password) -> { success: boolean, userId: string }`.

- [ ] **Step 1: Replace `app.js` with**

```js
// Simple webapp with login form handling
import { setUserId, clearUserId } from "./session.js";

const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app; the API would return the userId.
  return { success: true, userId: crypto.randomUUID() };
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
    if (result.success && result.userId) {
      setUserId(result.userId);
    } else {
      clearUserId();
    }
    console.log("Login result:", result);
  } else {
    console.error("Validation error:", validation.error);
  }
});
```

- [ ] **Step 2: Load `app.js` as a module** — in `index.html` change line 13

from `  <script src="app.js"></script>`
to `  <script type="module" src="app.js"></script>`

- [ ] **Step 3: Run the unit tests (regression check)**

Run: `npm test`
Expected: 6 pass, 0 fail.

- [ ] **Step 4: Manual browser check** (ES modules do not load from `file://`; serve over HTTP)

Run: `python3 -m http.server 8000` from the repo root, open `http://localhost:8000/`.
1. Enter any username and password, submit. Console shows `Login result: { success: true, userId: "<uuid>" }` and no errors.
2. In DevTools console: `localStorage.getItem("app.userId")` returns the same uuid.
3. Reload the page; repeat step 2 — the uuid is still there.
4. Submit with an empty password: console shows `Validation error: Missing required fields`; stored id is unchanged.

Stop the server afterwards.

- [ ] **Step 5: Commit**

```bash
git add app.js index.html
git commit -m "Save the logged-in userId to the session on login"
```
