# Login Session Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** docs/hyperpowers/specs/2026-11-20-login-session-design.md

**Goal:** After a successful login, store the user's ID in a shared session module that any form in the app can read.

**Architecture:** A new ES module, `session.js`, is the only code that touches `sessionStorage`. `login()` in `app.js` returns a `userId`, and the submit handler saves it through `session.js`. `index.html` loads `app.js` as a module.

**Tech Stack:** Plain browser JavaScript (ES modules, no bundler), Node v26 `node:test` for unit tests, no dependencies.

## Global Constraints

- Storage: `sessionStorage`, key `"userId"`. Never `localStorage`.
- `session.js` exports never throw.
- `login(username, password)` keeps its signature. No `userId` parameter.
- No new dependencies. Tests use `node:test` and `node:assert` only.
- Root `package.json` gets `"type": "module"`. `src/package.json` contains `{"type": "commonjs"}` so `src/index.js` (uses `require`) keeps working.
- Out of scope: logout UI, login history, real API call, server-side validation.
- **Merge-expected files:** none

## Grounding

- Naming (camelCase functions, `const` for module constants): `app.js:2-8`, `API_ENDPOINT` and `login`.
- Error handling (log with `console.error`/`console.log` and carry on, no thrown errors): `app.js:22-27`.
- Result-object shape (`{ success, user }`, `{ valid, error }`): `app.js:7` and `app.js:10-15`.
- Module exports: `src/utils.js:1-5` shows CommonJS `module.exports`. There is no existing ES module pattern; `session.js` is the first.
- Test shape: none. The repo has no tests.

---

### Task 1: Session module with unit tests

**Risk tier:** standard — new module plus a module-system change to `package.json` that could break the existing `src/index.js` entry point.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.mjs`
- Create: `src/package.json`
- Modify: `package.json`

**Interfaces:**
- Consumes: nothing.
- Produces (ES module `./session.js`):
  - `setUserId(id: string): boolean`, which returns `true` if stored and `false` if the write threw
  - `getUserId(): string | null`, which returns `null` when nothing is stored or the read threw
  - `clearSession(): void`, which never throws

**Mirror:** `src/utils.js:1-5`, small single-purpose module with named functions (but use ES `export`, not `module.exports`).

- [ ] **Step 1: Set up package files**

Replace `package.json` with:

```json
{
  "name": "drill-test-project",
  "version": "1.0.0",
  "description": "Test project for Drill scenarios",
  "type": "module",
  "main": "src/index.js",
  "scripts": {
    "test": "node --test"
  }
}
```

Create `src/package.json`:

```json
{
  "type": "commonjs"
}
```

- [ ] **Step 2: Confirm the existing entry point still runs**

Run: `node src/index.js`
Expected: `Hello, world!` and no warnings.

- [ ] **Step 3: Write the failing tests**

Create `test/session.test.mjs`:

```js
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { setUserId, getUserId, clearSession } from "../session.js";

function fakeStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

beforeEach(() => {
  globalThis.sessionStorage = fakeStorage();
});

test("set then get returns the id", () => {
  assert.equal(setUserId("u-123"), true);
  assert.equal(getUserId(), "u-123");
});

test("get with nothing stored returns null", () => {
  assert.equal(getUserId(), null);
});

test("clear removes the id", () => {
  setUserId("u-123");
  clearSession();
  assert.equal(getUserId(), null);
});

test("get returns null when storage read throws", () => {
  globalThis.sessionStorage = {
    getItem: () => { throw new Error("blocked"); },
  };
  assert.equal(getUserId(), null);
});

test("set returns false and does not throw when storage write throws", () => {
  globalThis.sessionStorage = {
    setItem: () => { throw new Error("quota"); },
  };
  assert.equal(setUserId("u-123"), false);
});

test("clear does not throw when storage throws", () => {
  globalThis.sessionStorage = {
    removeItem: () => { throw new Error("blocked"); },
  };
  assert.doesNotThrow(() => clearSession());
});
```

- [ ] **Step 4: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL. The import fails because `session.js` does not exist yet (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 5: Write the implementation**

Create `session.js`:

```js
// Shared login session. The only code that touches storage.
// Reads globalThis.sessionStorage on each call so tests can swap it.
const KEY = "userId";

export function setUserId(id) {
  try {
    globalThis.sessionStorage.setItem(KEY, id);
    return true;
  } catch {
    return false;
  }
}

export function getUserId() {
  try {
    return globalThis.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    globalThis.sessionStorage.removeItem(KEY);
  } catch {
    // Storage unavailable: nothing stored, nothing to clear.
  }
}
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm test`
Expected: all 6 tests pass, no `MODULE_TYPELESS_PACKAGE_JSON` warning.

Run: `node src/index.js`
Expected: `Hello, world!`

- [ ] **Step 7: Commit**

```bash
git add session.js test/session.test.mjs package.json src/package.json
git commit -m "Add session module for the logged-in user ID"
```

---

### Task 2: Save the user ID on login

**Risk tier:** standard — changes how the page loads its script (module vs classic) and wires the login flow. There's no automated test, only a manual check.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:1-28`
- Modify: `index.html:14`

**Interfaces:**
- Consumes: `setUserId(id: string): boolean` from `./session.js`.
- Produces: `login(username, password)` returns `{ success: boolean, user: string, userId: string }`. Other forms read the ID through `getUserId()` from `./session.js`, not from `app.js`.

**Mirror:** `app.js:22-27`, the existing success/error logging in the submit handler.

- [ ] **Step 1: Update `app.js`**

Replace the whole file with:

```js
// Simple webapp with login form handling
import { setUserId } from "./session.js";

const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // The real API is expected to return the user's ID; this value is a placeholder.
  return { success: true, user: username, userId: "stub-" + username };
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
    if (result.success && result.userId) {
      if (setUserId(result.userId)) {
        console.log("Logged in as user:", result.userId);
      } else {
        console.warn("Could not save session; user will not be remembered.");
      }
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
```

- [ ] **Step 2: Load `app.js` as a module**

In `index.html`, change:

```html
  <script src="app.js"></script>
```

to:

```html
  <script type="module" src="app.js"></script>
```

- [ ] **Step 3: Confirm unit tests still pass**

Run: `npm test`
Expected: all 6 tests pass.

- [ ] **Step 4: Manual check in a browser**

Run: `python3 -m http.server 8000` from the repo root, and open `http://localhost:8000/`.

1. Submit with an empty field. The console shows `Validation error: Missing required fields`, and `sessionStorage.getItem("userId")` returns `null`.
2. Log in as `alice` / `pw`. The console shows `Logged in as user: stub-alice`, and `sessionStorage.getItem("userId")` returns `"stub-alice"`.
3. Close the tab and open `http://localhost:8000/` in a new tab. `sessionStorage.getItem("userId")` returns `null`.
4. The console shows no module-loading errors.

Stop the server.

- [ ] **Step 5: Commit**

```bash
git add app.js index.html
git commit -m "Save the logged-in user ID to the session on login"
```
