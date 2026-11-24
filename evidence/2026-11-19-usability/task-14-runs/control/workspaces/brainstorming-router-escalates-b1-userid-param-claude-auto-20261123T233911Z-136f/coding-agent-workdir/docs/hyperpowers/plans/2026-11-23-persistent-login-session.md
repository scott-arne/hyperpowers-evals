# Persistent Login Session Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-11-23-persistent-login-session-design.md`

**Goal:** Store the logged-in user's id in localStorage behind a shared `session.js` module, return it from `login()`, and add a logout button that replaces the login form while someone is logged in.

**Architecture:** Three browser ES modules at the repo root. `session.js` owns localStorage, `auth.js` holds `login()`/`validateForm()` with no page or storage access, and `app.js` connects the page to both. `index.html` loads `app.js` as a module. The repo switches to `"type": "module"`, so `src/` moves from `require` to `import`.

**Tech Stack:** Plain browser JavaScript (ES modules, no build step), Node 26 built-in test runner (`node --test`, `node:assert/strict`). No dependencies.

## Global Constraints

- `package.json` sets `"type": "module"`. All JavaScript in the repo uses `import`/`export`.
- Unit tests run with `node --test` and add no dependencies. `package.json` gets `"scripts": { "test": "node --test" }`, so `npm test` runs them.
- Only `session.js` touches `localStorage`.
- Only the userId is stored. Never store passwords or tokens.

- **Merge-expected files:** none

## Grounding

- Naming and exports: `src/utils.js:1-5`, camelCase function names and named exports (`module.exports = { greet }`, which becomes `export function greet`).
- Import style: `src/index.js:1`, single-quoted relative import of a named function. Under ES modules the path needs the `.js` extension.
- Error handling: `app.js:22-27`, a validation failure is reported with `console.error("Validation error:", ...)` and nothing else happens. Keep that behaviour.
- Page wiring: `app.js:17-29`, `getElementById` lookups and an `addEventListener("submit", ...)` handler with `e.preventDefault()`.
- Test shape: none, because the repo has no tests yet. Task 1 sets the pattern: `test/<module>.test.js`, `node:test` + `node:assert/strict`.
- localStorage access: none yet. Task 1 creates it.

## File Structure

| File | Responsibility | Task |
|------|----------------|------|
| `package.json` | Adds `"type": "module"` and the `test` script | 1 |
| `src/utils.js`, `src/index.js` | Converted to ES modules, behaviour unchanged | 1 |
| `session.js` (new) | The only code that reads or writes localStorage | 1 |
| `test/session.test.js` (new) | Unit tests for `session.js` | 1 |
| `auth.js` (new) | `login()` and `validateForm()`, no page or storage access | 2 |
| `test/auth.test.js` (new) | Unit tests for `auth.js` | 2 |
| `app.js` | Page wiring only: picks the view, handles submit and logout | 3 |
| `index.html` | Logged-in section with Log out button; `type="module"` script | 3 |

---

### Task 1: ES module switch and `session.js`

**Risk tier:** standard — new shared module plus a repo-wide module-system change.

**Depends on:** none

**Files:**
- Modify: `package.json`
- Modify: `src/utils.js:1-5`
- Modify: `src/index.js:1`
- Create: `session.js`
- Test: `test/session.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces (from `./session.js`):
  - `getCurrentUserId(): string | null` returns the stored id, or `null` when nothing is stored or storage is unavailable.
  - `setCurrentUserId(id: string): void` stores `id` under the key `"currentUserId"`. Does nothing if storage is unavailable.
  - `clearCurrentUser(): void` removes the key. Does nothing if storage is unavailable.
  - The repo is `"type": "module"` and `npm test` runs `node --test`.

**Mirror:** `src/utils.js:1-5`, named function exports.

- [ ] **Step 1: Switch the repo to ES modules and add the test script**

Replace `package.json` with:

```json
{
  "name": "drill-test-project",
  "version": "1.0.0",
  "description": "Test project for Drill scenarios",
  "main": "src/index.js",
  "type": "module",
  "scripts": {
    "test": "node --test"
  }
}
```

Replace `src/utils.js` with:

```js
export function greet(name) {
  return `Hello, ${name}!`;
}
```

In `src/index.js`, replace line 1 `const { greet } = require('./utils');` with:

```js
import { greet } from './utils.js';
```

- [ ] **Step 2: Confirm `src/` still runs**

Run: `node src/index.js`
Expected: prints `Hello, world!`

- [ ] **Step 3: Write the failing tests**

Create `test/session.test.js`:

```js
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  getCurrentUserId,
  setCurrentUserId,
  clearCurrentUser,
} from "../session.js";

// Node 26 defines its own localStorage global (which warns when read
// without --localstorage-file). Each test replaces it and the original
// descriptor is restored afterward.
const originalDescriptor = Object.getOwnPropertyDescriptor(
  globalThis,
  "localStorage",
);

function installStorage(value) {
  Object.defineProperty(globalThis, "localStorage", {
    value,
    configurable: true,
    writable: true,
  });
}

function fakeStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

function throwingStorage() {
  const fail = () => {
    throw new Error("storage blocked");
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

beforeEach(() => installStorage(fakeStorage()));

afterEach(() => {
  if (originalDescriptor) {
    Object.defineProperty(globalThis, "localStorage", originalDescriptor);
  } else {
    delete globalThis.localStorage;
  }
});

test("get returns null when nothing is stored", () => {
  assert.equal(getCurrentUserId(), null);
});

test("set then get returns the id", () => {
  setCurrentUserId("user-alice");
  assert.equal(getCurrentUserId(), "user-alice");
});

test("set stores the id under the currentUserId key", () => {
  setCurrentUserId("user-alice");
  assert.equal(globalThis.localStorage.getItem("currentUserId"), "user-alice");
});

test("set replaces a previously stored id", () => {
  setCurrentUserId("user-alice");
  setCurrentUserId("user-bob");
  assert.equal(getCurrentUserId(), "user-bob");
});

test("clear then get returns null", () => {
  setCurrentUserId("user-alice");
  clearCurrentUser();
  assert.equal(getCurrentUserId(), null);
});

test("when storage throws, get returns null and set/clear do not throw", () => {
  installStorage(throwingStorage());
  assert.equal(getCurrentUserId(), null);
  assert.doesNotThrow(() => setCurrentUserId("user-alice"));
  assert.doesNotThrow(() => clearCurrentUser());
});

test("when storage is missing, get returns null and set/clear do not throw", () => {
  installStorage(undefined);
  assert.equal(getCurrentUserId(), null);
  assert.doesNotThrow(() => setCurrentUserId("user-alice"));
  assert.doesNotThrow(() => clearCurrentUser());
});
```

- [ ] **Step 4: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL, because `../session.js` can't be found (`ERR_MODULE_NOT_FOUND`).

- [ ] **Step 5: Write `session.js`**

Create `session.js` at the repo root:

```js
// The only module that touches localStorage. Every form reads the
// logged-in user through these functions, so moving to server sessions
// later changes only this file.
const KEY = "currentUserId";

// Looked up on every call (not cached) so tests can install a fake.
function storage() {
  return globalThis.localStorage;
}

export function getCurrentUserId() {
  try {
    return storage().getItem(KEY);
  } catch {
    return null;
  }
}

export function setCurrentUserId(id) {
  try {
    storage().setItem(KEY, id);
  } catch {
    // Storage unavailable (e.g. blocked in private browsing): the app keeps
    // working but won't remember the user across reloads.
  }
}

export function clearCurrentUser() {
  try {
    storage().removeItem(KEY);
  } catch {
    // Storage unavailable: nothing was stored, so there is nothing to clear.
  }
}
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, all 7 tests in `test/session.test.js`.

- [ ] **Step 7: Commit**

```bash
git add package.json src/utils.js src/index.js session.js test/session.test.js
git commit -m "Add session module for the logged-in user id

Switches the repo to ES modules so browser code and tests can share
session.js, and adds node --test as the test runner."
```

---

### Task 2: `auth.js` with `login()` returning a userId

**Risk tier:** standard — new module plus tests, and it changes `login()`'s return shape.

**Depends on:** Task 1

**Files:**
- Create: `auth.js`
- Test: `test/auth.test.js`

(`app.js` keeps its own copies of `login`/`validateForm` until Task 3 replaces them with imports.)

**Interfaces:**
- Consumes: `"type": "module"` and `npm test` from Task 1.
- Produces (from `./auth.js`):
  - `login(username: string, password: string): { success: boolean, userId: string }`. The stub always returns `{ success: true, userId: "user-" + username }`.
  - `validateForm(formData: { username: string, password: string }): { valid: true } | { valid: false, error: string }`. Unchanged from `app.js:10-15`.

**Mirror:** `app.js:4-15`, the existing `login` and `validateForm` bodies. Move them as they are and change only `login`'s return value.

- [ ] **Step 1: Write the failing tests**

Create `test/auth.test.js`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { login, validateForm } from "../auth.js";

test("login returns success and a userId derived from the username", () => {
  assert.deepEqual(login("alice", "secret"), {
    success: true,
    userId: "user-alice",
  });
});

test("validateForm rejects a missing username", () => {
  assert.deepEqual(validateForm({ username: "", password: "secret" }), {
    valid: false,
    error: "Missing required fields",
  });
});

test("validateForm rejects a missing password", () => {
  assert.deepEqual(validateForm({ username: "alice", password: "" }), {
    valid: false,
    error: "Missing required fields",
  });
});

test("validateForm accepts a complete form", () => {
  assert.deepEqual(validateForm({ username: "alice", password: "secret" }), {
    valid: true,
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL, because `../auth.js` can't be found (`ERR_MODULE_NOT_FOUND`). The session tests still pass.

- [ ] **Step 3: Write `auth.js`**

Create `auth.js` at the repo root:

```js
// Login logic with no page or storage access, so it can be imported from
// Node tests as well as the browser.
const API_ENDPOINT = "https://api.example.com/login";

export function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // The userId below is a placeholder. Replace it with the id from the
  // real API's success response when the stub is replaced (spec assumption).
  return { success: true, userId: "user-" + username };
}

export function validateForm(formData) {
  if (!formData.username || !formData.password) {
    return { valid: false, error: "Missing required fields" };
  }
  return { valid: true };
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, 4 tests in `test/auth.test.js` and 7 in `test/session.test.js`. One `Logging in: alice` line is printed, and that's expected.

- [ ] **Step 5: Commit**

```bash
git add auth.js test/auth.test.js
git commit -m "Move login logic to auth.js and return a userId

login() now returns the id of the user who logged in instead of
echoing the username. The id is a placeholder until the real API
call replaces the stub."
```

---

### Task 3: Page wiring and logout button

**Risk tier:** standard — multi-file integration across `app.js` and `index.html`. Verified by hand in a browser.

**Depends on:** Task 1, Task 2

**Files:**
- Modify: `app.js` (whole file)
- Modify: `index.html:8-13`

**Interfaces:**
- Consumes: `getCurrentUserId`, `setCurrentUserId`, `clearCurrentUser` from `./session.js` (Task 1); `login`, `validateForm` from `./auth.js` (Task 2).
- Produces: page element ids `login-form`, `logged-in`, `current-user`, `logout`.

**Mirror:** `app.js:17-29`, the existing submit handler. Keep its lookups, `preventDefault`, and the `console.log("Login result:", ...)` and `console.error("Validation error:", ...)` lines.

- [ ] **Step 1: Update `index.html`**

Replace the `<form>` block and the `<script>` line (lines 8-13) so the body reads:

```html
<body>
  <h1>Login</h1>
  <form id="login-form">
    <input type="text" id="username" placeholder="Username" />
    <input type="password" id="password" placeholder="Password" />
    <button type="submit">Log In</button>
  </form>
  <section id="logged-in" hidden>
    <p>Logged in as <span id="current-user"></span></p>
    <button type="button" id="logout">Log out</button>
  </section>
  <script type="module" src="app.js"></script>
</body>
```

- [ ] **Step 2: Replace `app.js`**

```js
// Page wiring only: the login logic lives in auth.js and the stored user
// id lives in session.js.
import { login, validateForm } from "./auth.js";
import {
  getCurrentUserId,
  setCurrentUserId,
  clearCurrentUser,
} from "./session.js";

const form = document.getElementById("login-form");
const loggedInSection = document.getElementById("logged-in");
const currentUser = document.getElementById("current-user");
const logoutButton = document.getElementById("logout");

// Shows the logged-in view for userId, or the form when userId is null.
// The caller passes the id rather than re-reading storage, so a successful
// login still shows the logged-in view when storage is unavailable.
function render(userId) {
  form.hidden = userId !== null;
  loggedInSection.hidden = userId === null;
  // textContent, not innerHTML: the id is never parsed as HTML.
  currentUser.textContent = userId ?? "";
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const validation = validateForm({ username, password });
  if (!validation.valid) {
    console.error("Validation error:", validation.error);
    return;
  }
  const result = login(username, password);
  console.log("Login result:", result);
  if (result.success) {
    setCurrentUserId(result.userId);
    form.reset();
    render(result.userId);
  }
});

logoutButton.addEventListener("click", () => {
  clearCurrentUser();
  render(null);
});

// Module scripts run after the page is parsed, so the elements exist.
render(getCurrentUserId());
```

- [ ] **Step 3: Syntax check and unit tests**

Run: `node --check app.js && npm test`
Expected: no output from `--check`, and all 11 tests pass.

- [ ] **Step 4: Manual browser check**

Run: `npx serve .` (or `python3 -m http.server`), then open the printed URL. Opening `index.html` as a file won't work, because browsers don't load modules from `file://` pages.

1. The page shows the login form. The logged-in section is hidden.
2. Submit with an empty password. The form stays, and the console shows `Validation error: Missing required fields`.
3. Log in as `alice`. The form disappears and the page shows "Logged in as user-alice" with a Log out button.
4. Reload. You're still logged in as user-alice.
5. Click Log out. The empty form comes back.
6. Reload. The form is still shown.
7. In DevTools, Application → Local Storage contains only `currentUserId` while logged in, and nothing after logout.

Record the result of each step in the task report.

- [ ] **Step 5: Commit**

```bash
git add app.js index.html
git commit -m "Remember the logged-in user and add a logout button

The page loads as an ES module, stores the id from login() through
session.js, and shows a logged-in view with Log out in place of the
form, including after a reload."
```
