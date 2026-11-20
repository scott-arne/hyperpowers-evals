# Login userId Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-11-20-login-user-id-design.md`

**Goal:** `login()` returns a userId that is kept in localStorage behind a small `session.js` module that any form can import.

**Architecture:** Three browser ES modules at the repo root. `session.js` is the only code that touches localStorage. `auth.js` holds `login()` with no DOM dependency. `app.js` connects the form to both. Node's built-in test runner tests `session.js` and `auth.js` directly, using a fake localStorage on `globalThis`.

**Tech Stack:** Plain browser JavaScript (ES modules, no build step), Node `node:test` + `node:assert/strict` for tests.

## Global Constraints

- No new dependencies. Tests use only `node:test` and `node:assert/strict`.
- Do not add `"type": "module"` to `package.json`: it would break the CommonJS files in `src/`. ESM `.js` files load under Node through its automatic module syntax detection (verified on this machine's Node v26.13.1 with `node --test tests/`).
- `src/index.js` and `src/utils.js` stay unchanged.
- localStorage key: `"userId"`.
- `getUserId()` returns `null` when nothing is stored or storage is unavailable. None of the session functions throw.
- Stub userId format: `"user-" + username`.
- No logout UI.
- **Merge-expected files:** none

## Grounding

- Naming: `app.js:4-15`. camelCase function declarations (`login`, `validateForm`), double-quoted strings, 2-space indent, semicolons.
- Result shape: `app.js:7` and `app.js:12-14` return plain objects (`{ success, user }`, `{ valid, error }`) instead of throwing.
- Error handling with try/catch: none. There is no existing pattern for catching exceptions; `session.js` introduces it.
- Module exports: `src/utils.js:5` uses CommonJS `module.exports`. There is no existing ES module pattern; the new browser files use `export function`.
- Test shape: none. The repo has no tests or test runner yet; Task 1 creates them.

---

### Task 1: Session module

**Risk tier:** standard (new module, new test setup and `package.json` script)

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `tests/session.test.js`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Consumes: nothing.
- Produces: `session.js` exports `setUserId(id: string): void`, `getUserId(): string | null` and `clearUserId(): void`. Each call reads `globalThis.localStorage` at call time, not when the module loads, so tests can swap it.

**Mirror:** `app.js:4-8`, for naming and formatting style.

- [ ] **Step 1: Add the test script to `package.json`**

Replace the whole file with:

```json
{
  "name": "drill-test-project",
  "version": "1.0.0",
  "description": "Test project for Drill scenarios",
  "main": "src/index.js",
  "scripts": {
    "test": "node --test tests/"
  }
}
```

- [ ] **Step 2: Write the failing tests** in `tests/session.test.js`:

```js
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { setUserId, getUserId, clearUserId } from "../session.js";

function fakeStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

function throwingStorage() {
  const boom = () => {
    throw new Error("storage blocked");
  };
  return { getItem: boom, setItem: boom, removeItem: boom };
}

beforeEach(() => {
  globalThis.localStorage = fakeStorage();
});

afterEach(() => {
  delete globalThis.localStorage;
});

test("getUserId returns null when nothing is stored", () => {
  assert.equal(getUserId(), null);
});

test("setUserId then getUserId returns the id", () => {
  setUserId("user-alice");
  assert.equal(getUserId(), "user-alice");
});

test("setUserId stores under the userId key", () => {
  setUserId("user-alice");
  assert.equal(globalThis.localStorage.getItem("userId"), "user-alice");
});

test("clearUserId removes the id", () => {
  setUserId("user-alice");
  clearUserId();
  assert.equal(getUserId(), null);
});

test("without localStorage nothing throws and getUserId is null", () => {
  delete globalThis.localStorage;
  assert.doesNotThrow(() => setUserId("user-alice"));
  assert.doesNotThrow(() => clearUserId());
  assert.equal(getUserId(), null);
});

test("with throwing localStorage nothing throws and getUserId is null", () => {
  globalThis.localStorage = throwingStorage();
  assert.doesNotThrow(() => setUserId("user-alice"));
  assert.doesNotThrow(() => clearUserId());
  assert.equal(getUserId(), null);
});
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL, because the module `../session.js` can't be found.

- [ ] **Step 4: Write `session.js`**

```js
// The only module that touches storage for the logged-in user's id.
const KEY = "userId";

export function setUserId(id) {
  try {
    globalThis.localStorage.setItem(KEY, id);
  } catch {
    // Storage missing or blocked: nothing to persist to.
  }
}

export function getUserId() {
  try {
    return globalThis.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function clearUserId() {
  try {
    globalThis.localStorage.removeItem(KEY);
  } catch {
    // Storage missing or blocked: nothing to clear.
  }
}
```

When `localStorage` is undefined, the property access throws a `TypeError`, which the same `catch` handles.

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: 6 tests, 6 pass, 0 fail.

- [ ] **Step 6: Commit**

```bash
git add package.json session.js tests/session.test.js
git commit -m "Add session module that stores the logged-in userId"
```

---

### Task 2: Auth module returning userId

**Risk tier:** low (single new module whose full content is in this plan, plus its test)

**Depends on:** Task 1

**Files:**
- Create: `auth.js`
- Create: `tests/auth.test.js`

**Interfaces:**
- Consumes: the `npm test` script from Task 1.
- Produces: `auth.js` exports `API_ENDPOINT: string` and `login(username: string, password: string): { success: true, user: string, userId: string }`.

**Mirror:** `app.js:2-8`, the `API_ENDPOINT` constant and `login` stub being moved.

- [ ] **Step 1: Write the failing test** in `tests/auth.test.js`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { login } from "../auth.js";

test("login returns success, user and a userId", () => {
  const result = login("alice", "pw");
  assert.equal(result.success, true);
  assert.equal(result.user, "alice");
  assert.equal(result.userId, "user-alice");
});
```

- [ ] **Step 2: Run the tests and confirm this one fails**

Run: `npm test`
Expected: FAIL, because the module `../auth.js` can't be found. The session tests still pass.

- [ ] **Step 3: Write `auth.js`**

```js
export const API_ENDPOINT = "https://api.example.com/login";

export function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app and read userId from the response.
  return { success: true, user: username, userId: "user-" + username };
}
```

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm test`
Expected: 7 tests, 7 pass, 0 fail.

- [ ] **Step 5: Commit**

```bash
git add auth.js tests/auth.test.js
git commit -m "Move login into auth module and return a userId"
```

---

### Task 3: Connect the form to auth and session

**Risk tier:** standard (changes two files, and the script loading switches to ES modules)

**Depends on:** Task 1, Task 2

**Files:**
- Modify: `app.js` (whole file)
- Modify: `index.html:13`

**Interfaces:**
- Consumes: `login` from `./auth.js` and `setUserId` from `./session.js`.
- Produces: nothing other modules rely on.

**Mirror:** `app.js:17-28`, the existing submit handler being kept.

- [ ] **Step 1: Replace `app.js`** with:

```js
// Simple webapp with login form handling
import { login } from "./auth.js";
import { setUserId } from "./session.js";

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
      setUserId(result.userId);
      console.log("Logged in userId:", result.userId);
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
```

- [ ] **Step 2: Load the script as a module** by changing `index.html` line 13 from

```html
  <script src="app.js"></script>
```

to

```html
  <script type="module" src="app.js"></script>
```

- [ ] **Step 3: Confirm the unit tests still pass and that `app.js` parses**

Run: `npm test && node --check app.js`
Expected: 7 tests, 7 pass, and `node --check` prints nothing (exit code 0).

- [ ] **Step 4: Manual browser check**

Run: `npx serve .` (or `python3 -m http.server`) from the repo root, then open the printed URL.
Enter username `alice` and any password, then submit.
Expected: the console shows `Logged in userId: user-alice`, and DevTools → Application → Local Storage shows `userId = user-alice`. After a reload, `localStorage.getItem("userId")` in the console still returns `"user-alice"`.
If no browser is available to the implementer, report this step as not run instead of claiming it passed.

- [ ] **Step 5: Commit**

```bash
git add app.js index.html
git commit -m "Store the logged-in userId from the login form"
```
