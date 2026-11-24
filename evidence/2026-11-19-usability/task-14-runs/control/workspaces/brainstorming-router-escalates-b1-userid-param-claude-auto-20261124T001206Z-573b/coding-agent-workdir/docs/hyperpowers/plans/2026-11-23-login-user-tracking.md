# Login User Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-11-23-login-user-tracking-design.md`

**Goal:** Have `login(username, password)` get `userId` from the server's response and keep it for the session, so the app knows who is logged in.

**Architecture:** Everything stays in `app.js`, a classic browser script. Task 1 makes it loadable under Node: the form wiring only runs when a `document` exists, and the functions are exported only when `module` exists. It also adds `getCurrentUser()` and a test runner. Task 2 replaces the `login` stub with an async `fetch` POST that saves `{ userId, username }` to `sessionStorage` under `currentUser` on success and clears that key on any failure.

**Tech Stack:** Plain browser JavaScript, `fetch`, `sessionStorage`, Node's built-in `node:test` and `node:assert/strict` (Node v26 is installed).

## Global Constraints

- No new dependencies. Tests use `node:test` only.
- `package.json` test script: `"test": "node --test"`. Tests live in `test/app.test.js`.
- Storage key: `currentUser`. Value: `JSON.stringify({ userId, username })`. Storage: `sessionStorage`, never `localStorage`.
- `login(username, password)` keeps its two parameters. No `userId` parameter.
- `login` success return value: `{ success: true, userId, username }`. Failure return value: `{ success: false, error }`, where `error` is a short string.
- A failure is any of: a non-2xx status, a network error, a body that isn't JSON, or a missing or empty `userId`. Every failure removes `currentUser`.
- The page must behave as it does today in a browser.
- Assumption: the login response body includes `userId`, validate via confirmation from the backend owner, before merging (this is not a task blocker: the tests use fake responses).
- **Merge-expected files:** `app.js`, `test/app.test.js`

## Grounding

- Login function and its current return shape: `app.js:4-8`. This is the stub that Task 2 replaces.
- Error-result shape (`{ valid: false, error: "<message>" }`): `app.js:10-15`. Failures in `login` follow the same pattern of a boolean plus an `error` string.
- CommonJS export: `src/utils.js:5` (`module.exports = { greet };`).
- DOM wiring at load: `app.js:17-28`. Task 1 wraps it and Task 2 makes its handler async.
- Test shape: none. The repo has no tests or test runner yet.

## File Structure

- Modify `app.js`: add the `CURRENT_USER_KEY` constant, `getCurrentUser()`, the async `login()`, the guarded DOM wiring and the guarded export.
- Modify `package.json`: add the `test` script.
- Create `test/app.test.js`: fakes for `sessionStorage` and `fetch`, and tests for `getCurrentUser` and `login`.

---

### Task 1: Test setup, Node-loadable `app.js`, and `getCurrentUser()`

**Risk tier:** standard — the default; it changes how `app.js` loads and adds the test infrastructure.

**Depends on:** none

**Files:**
- Modify: `package.json`
- Modify: `app.js:1-28`
- Create: `test/app.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `getCurrentUser(): { userId: string, username: string } | null` and the constant `CURRENT_USER_KEY = "currentUser"` in `app.js`. When loaded under Node, `app.js` sets `module.exports = { login, getCurrentUser }`. `test/app.test.js` provides `fakeStorage()` and sets `globalThis.sessionStorage` to a fresh fake in `beforeEach`.

**Mirror:** `src/utils.js:5`, the export style.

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

Create `test/app.test.js`:

```js
const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

function fakeStorage() {
  const items = new Map();
  return {
    getItem: (key) => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => items.set(key, String(value)),
    removeItem: (key) => items.delete(key),
  };
}

beforeEach(() => {
  globalThis.sessionStorage = fakeStorage();
});

const { getCurrentUser } = require("../app.js");

test("getCurrentUser returns null when nothing is stored", () => {
  assert.equal(getCurrentUser(), null);
});

test("getCurrentUser returns the stored user", () => {
  sessionStorage.setItem("currentUser", JSON.stringify({ userId: "u-1", username: "alice" }));
  assert.deepEqual(getCurrentUser(), { userId: "u-1", username: "alice" });
});

test("getCurrentUser returns null when the stored value is not JSON", () => {
  sessionStorage.setItem("currentUser", "not json{");
  assert.equal(getCurrentUser(), null);
});
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL. Loading `app.js` throws `ReferenceError: document is not defined`.

- [ ] **Step 4: Make `app.js` loadable under Node and add `getCurrentUser`**

Leave `login` (lines 4-8) and `validateForm` (lines 10-15) unchanged. Add this right after the `API_ENDPOINT` line (line 2):

```js
const CURRENT_USER_KEY = "currentUser";

function getCurrentUser() {
  const raw = sessionStorage.getItem(CURRENT_USER_KEY);
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
```

Replace the DOM wiring block (lines 17-28) with this, which is the same handler inside a guard, followed by the export:

```js
if (typeof document !== "undefined") {
  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const validation = validateForm({ username, password });
    if (validation.valid) {
      const result = login(username, password);
      console.log("Login result:", result);
    } else {
      console.error("Validation error:", validation.error);
    }
  });
}

if (typeof module !== "undefined") {
  module.exports = { login, getCurrentUser };
}
```

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: PASS, 3 tests.

- [ ] **Step 6: Commit**

```bash
git add package.json app.js test/app.test.js
git commit -m "Add node:test setup and getCurrentUser helper"
```

---

### Task 2: Async `login` that stores `userId` from the server response

**Risk tier:** standard — it changes the login flow and the auth-adjacent session state across `app.js` and its tests.

**Depends on:** Task 1

**Files:**
- Modify: `app.js` (the `login` function and the submit handler)
- Test: `test/app.test.js`

**Interfaces:**
- Consumes: `CURRENT_USER_KEY`, `getCurrentUser()`, the `module.exports` line and the `fakeStorage`/`beforeEach` setup from Task 1.
- Produces: `async login(username: string, password: string): Promise<{ success: true, userId: string, username: string } | { success: false, error: string }>`.

**Mirror:** `app.js:10-15`, the `{ ok-flag, error }` result shape.

- [ ] **Step 1: Write the failing tests**

Change the require line in `test/app.test.js` to:

```js
const { login, getCurrentUser } = require("../app.js");
```

Then add these at the end of the file:

```js
function fakeFetch(response) {
  const calls = [];
  const fn = async (url, options) => {
    calls.push({ url, options });
    if (response instanceof Error) throw response;
    return response;
  };
  fn.calls = calls;
  return fn;
}

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

const previousUser = JSON.stringify({ userId: "old", username: "previous" });

test("login posts credentials and stores userId from the response", async () => {
  globalThis.fetch = fakeFetch(jsonResponse(200, { userId: "u-42", username: "alice" }));

  const result = await login("alice", "secret");

  assert.deepEqual(result, { success: true, userId: "u-42", username: "alice" });
  assert.deepEqual(getCurrentUser(), { userId: "u-42", username: "alice" });
  const { url, options } = fetch.calls[0];
  assert.equal(url, "https://api.example.com/login");
  assert.equal(options.method, "POST");
  assert.deepEqual(JSON.parse(options.body), { username: "alice", password: "secret" });
});

test("login falls back to the submitted username when the response has none", async () => {
  globalThis.fetch = fakeFetch(jsonResponse(200, { userId: "u-42" }));

  const result = await login("alice", "secret");

  assert.deepEqual(result, { success: true, userId: "u-42", username: "alice" });
});

test("login fails and stores nothing when the response has no userId", async () => {
  globalThis.fetch = fakeFetch(jsonResponse(200, { username: "alice" }));

  const result = await login("alice", "secret");

  assert.equal(result.success, false);
  assert.equal(typeof result.error, "string");
  assert.equal(getCurrentUser(), null);
});

test("login fails on a non-2xx response and clears the previous user", async () => {
  sessionStorage.setItem("currentUser", previousUser);
  globalThis.fetch = fakeFetch(jsonResponse(401, { error: "bad credentials" }));

  const result = await login("alice", "wrong");

  assert.equal(result.success, false);
  assert.equal(getCurrentUser(), null);
});

test("login fails on a network error and clears the previous user", async () => {
  sessionStorage.setItem("currentUser", previousUser);
  globalThis.fetch = fakeFetch(new TypeError("fetch failed"));

  const result = await login("alice", "secret");

  assert.equal(result.success, false);
  assert.equal(getCurrentUser(), null);
});

test("login fails when the response body is not JSON", async () => {
  globalThis.fetch = fakeFetch({
    ok: true,
    status: 200,
    json: async () => {
      throw new SyntaxError("Unexpected token");
    },
  });

  const result = await login("alice", "secret");

  assert.equal(result.success, false);
  assert.equal(getCurrentUser(), null);
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm test`
Expected: the 3 `getCurrentUser` tests pass and the 6 `login` tests fail. For example, the first one fails on `deepEqual` because the stub returns `{ success: true, user: "alice" }`.

- [ ] **Step 3: Replace the `login` stub**

Replace the whole stub `login` function in `app.js` with:

```js
async function login(username, password) {
  console.log("Logging in:", username);
  let response;
  try {
    response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
  } catch {
    return loginFailed("Network error");
  }
  if (!response.ok) {
    return loginFailed(`Login failed (${response.status})`);
  }
  let body;
  try {
    body = await response.json();
  } catch {
    return loginFailed("Invalid response from server");
  }
  if (!body || !body.userId) {
    return loginFailed("Response missing userId");
  }
  const user = { userId: body.userId, username: body.username || username };
  sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  return { success: true, ...user };
}

function loginFailed(error) {
  sessionStorage.removeItem(CURRENT_USER_KEY);
  return { success: false, error };
}
```

- [ ] **Step 4: Make the submit handler await `login`**

Inside the `if (typeof document !== "undefined")` block, change the handler to `async` and await the call:

```js
  document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const validation = validateForm({ username, password });
    if (validation.valid) {
      const result = await login(username, password);
      console.log("Login result:", result);
    } else {
      console.error("Validation error:", validation.error);
    }
  });
```

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: PASS, 9 tests.

- [ ] **Step 6: Check that `app.js` still parses as a browser script**

Run: `node --check app.js`
Expected: no output, exit code 0.

- [ ] **Step 7: Commit**

```bash
git add app.js test/app.test.js
git commit -m "Make login POST to the API and keep userId for the session"
```
