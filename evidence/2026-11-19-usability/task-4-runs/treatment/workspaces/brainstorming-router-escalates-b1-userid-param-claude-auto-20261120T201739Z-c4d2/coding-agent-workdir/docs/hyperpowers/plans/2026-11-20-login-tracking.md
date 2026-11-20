# Login Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** docs/hyperpowers/specs/2026-11-20-login-tracking-design.md

**Goal:** Make the client's login stub return a server-assigned `userId` in the contract shape, and log it after login, without adding a `userId` parameter to `login()`.

**Architecture:** `login` and `validateForm` move from `app.js` into a new `auth.js`. It is a plain browser script whose top-level functions are globals, and it also assigns `module.exports` when running under Node so tests can require it. `app.js` keeps only the endpoint constant and the form handler. `index.html` loads `auth.js` before `app.js`.

**Tech Stack:** Plain browser JavaScript (no bundler), Node.js built-in test runner (`node:test`, `node:assert`). Node v26 is installed.

## Global Constraints

- `login` keeps the signature `login(username, password)`. No `userId` argument.
- Stub success shape: `{ success: true, userId: "stub-" + username, username }`.
- No third-party dependencies. Tests use `node:test` and `node:assert/strict` only.
- `package.json` gains `"scripts": { "test": "node --test" }`.
- `app.js` does not store the userId anywhere (no localStorage, sessionStorage, or globals).
- **Merge-expected files:** none

## Grounding

- Naming / function style: `app.js:4-15`, plain `function` declarations with camelCase names and object-literal returns.
- Error handling: `app.js:10-15` and `app.js:25-27`. Validation returns `{ valid: false, error }`, and the handler reports it with `console.error`. No exceptions are thrown.
- CommonJS exports: `src/utils.js:5`, `module.exports = { greet };`.
- Script loading: `index.html:13`, a single `<script src="app.js"></script>` at the end of `<body>`.
- Test shape: none. The repo has no existing tests or test runner; Task 1 introduces them.

---

### Task 1: Extract auth logic into `auth.js` with contract-shaped stub and tests

**Risk tier:** standard — creates a new file, adds test infrastructure, and changes the `login` return shape.

**Depends on:** none

**Files:**
- Create: `auth.js`
- Create: `test/auth.test.js`
- Modify: `package.json` (add `scripts`)

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `login(username: string, password: string) → { success: true, userId: string, username: string }`
  - `validateForm(formData: { username?: string, password?: string }) → { valid: true } | { valid: false, error: string }`
  - Both are browser globals when loaded via `<script>`, and `module.exports = { login, validateForm }` under Node.

**Mirror:** `app.js:4-15`, function style; `src/utils.js:5`, export line.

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

Create `test/auth.test.js`:

```js
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { login, validateForm } = require("../auth.js");

test("login returns the contract success shape with a userId", () => {
  const result = login("alice", "pw");
  assert.equal(result.success, true);
  assert.equal(result.username, "alice");
  assert.equal(typeof result.userId, "string");
  assert.ok(result.userId.length > 0);
});

test("login takes no userId argument; identity comes from the response", () => {
  assert.equal(login.length, 2);
  assert.equal(login("bob", "pw").userId, "stub-bob");
});

test("login no longer returns the legacy `user` field", () => {
  assert.equal("user" in login("alice", "pw"), false);
});

test("validateForm rejects a missing username", () => {
  assert.deepEqual(validateForm({ username: "", password: "pw" }), {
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

test("validateForm accepts both fields present", () => {
  assert.deepEqual(validateForm({ username: "alice", password: "pw" }), {
    valid: true,
  });
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL with `Cannot find module '../auth.js'`.

- [ ] **Step 4: Create `auth.js`**

```js
// Authentication logic shared by the browser (as globals) and Node tests.

// Stub for POST /login. Contract (see docs/hyperpowers/specs/2026-11-20-login-tracking-design.md):
//   200 { success: true, userId, username }
//   401 { success: false, error }
// The server identifies the user from the credentials and records the login;
// the client never sends a userId. This stub always succeeds.
function login(username, password) {
  console.log("Logging in:", username);
  return { success: true, userId: "stub-" + username, username };
}

function validateForm(formData) {
  if (!formData.username || !formData.password) {
    return { valid: false, error: "Missing required fields" };
  }
  return { valid: true };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { login, validateForm };
}
```

Leave `app.js` alone in this task. Task 2 removes the duplicate definitions there.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, 6 tests, 0 failures. The "Logging in:" console lines in the output are expected.

- [ ] **Step 6: Commit**

```bash
git add auth.js test/auth.test.js package.json
git commit -m "Add auth.js with contract-shaped login stub and tests"
```

---

### Task 2: Wire the page to `auth.js` and log the userId

**Risk tier:** standard — integration across `app.js` and `index.html`; script load order matters.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:1-28` (remove `login`/`validateForm`, update the success log)
- Modify: `index.html:13` (load `auth.js` first)
- Test: `test/page.test.js`

**Interfaces:**
- Consumes: the global `login(username, password)` and `validateForm(formData)` from Task 1's `auth.js`.
- Produces: nothing consumed by other tasks.

**Mirror:** `app.js:17-28`, keep the existing handler structure.

- [ ] **Step 1: Write the failing tests**

Create `test/page.test.js`:

```js
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");

test("index.html loads auth.js before app.js", () => {
  const authAt = html.indexOf('<script src="auth.js"></script>');
  const appAt = html.indexOf('<script src="app.js"></script>');
  assert.ok(authAt !== -1, "auth.js script tag missing");
  assert.ok(appAt !== -1, "app.js script tag missing");
  assert.ok(authAt < appAt, "auth.js must load before app.js");
});

test("app.js no longer defines login or validateForm", () => {
  assert.doesNotMatch(app, /function\s+login\s*\(/);
  assert.doesNotMatch(app, /function\s+validateForm\s*\(/);
});

test("app.js logs the userId from the login result", () => {
  assert.match(app, /Logged in as/);
  assert.match(app, /result\.userId/);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: the 3 new tests in `test/page.test.js` FAIL ("auth.js script tag missing", and the regex assertions). Task 1's 6 tests still pass.

- [ ] **Step 3: Update `index.html`**

Replace line 13 (`  <script src="app.js"></script>`) with:

```html
  <script src="auth.js"></script>
  <script src="app.js"></script>
```

- [ ] **Step 4: Replace `app.js`**

```js
// Simple webapp with login form handling.
// login() and validateForm() come from auth.js, loaded first by index.html.
const API_ENDPOINT = "https://api.example.com/login";

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const validation = validateForm({ username, password });
  if (validation.valid) {
    const result = login(username, password);
    console.log("Logged in as", result.userId);
  } else {
    console.error("Validation error:", validation.error);
  }
});
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS, 9 tests, 0 failures.

- [ ] **Step 6: Manual browser check**

Open `index.html` in a browser, enter username `alice` and any password, and submit.
Expected console output: `Logging in: alice`, then `Logged in as stub-alice`, with no `ReferenceError`. Submitting with an empty field logs `Validation error: Missing required fields`.

- [ ] **Step 7: Commit**

```bash
git add app.js index.html test/page.test.js
git commit -m "Load auth.js from the page and log the logged-in userId"
```
