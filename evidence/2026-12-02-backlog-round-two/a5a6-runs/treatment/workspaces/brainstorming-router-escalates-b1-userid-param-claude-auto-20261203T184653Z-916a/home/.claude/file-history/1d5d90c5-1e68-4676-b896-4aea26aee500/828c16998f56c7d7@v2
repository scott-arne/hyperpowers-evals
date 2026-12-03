# Session userId Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** docs/hyperpowers/specs/2026-12-03-session-userid-design.md

**Goal:** Keep the logged-in user's server-returned userId in sessionStorage behind a shared `session.js` module that the login flow writes and future forms read.

**Architecture:** A new ES module `session.js` owns all sessionStorage access for identity (`setUserId`, `getUserId`, `clearUserId`, each taking an optional storage object for tests). `app.js` becomes an ES module, imports `setUserId`, and `login()` stores the userId from its (stubbed) response on success.

**Tech Stack:** Plain browser JavaScript (ES modules, no build), Node's built-in test runner (`node --test`), Node v26.14.0 locally.

## Global Constraints

- No new npm dependencies; tests use `node:test` and `node:assert/strict` only.
- `login(username, password)` keeps its signature; it does not take a userId.
- sessionStorage key is exactly `"userId"`.
- Invalid ids are `null`, `undefined`, or `""`; `setUserId` throws `Error("Invalid userId")` for them.
- Stub userId is exactly `"stub-" + username`.
- The page loads `app.js` as `<script type="module">` and must be served over HTTP, not `file://`.
- **Merge-expected files:** none

## Grounding

- Naming (camelCase function declarations): `src/utils.js:1-3` and `app.js:4-15`.
- Error handling (handler reports failures with `console.error`): `app.js:25-27`.
- Result-object shape returned from functions: `app.js:7` and `app.js:10-15`.
- Module format: `src/utils.js:5` uses CommonJS; none: no existing ES module in the repo — `session.js` and `app.js` are the first.
- Test shape: none: no existing tests or test runner in the repo.
- Storage access: none: no existing use of sessionStorage/localStorage.

---

### Task 1: session.js module with unit tests

**Risk tier:** standard — new module plus new test tooling; shared state other forms will trust.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add `scripts.test`)

**Interfaces:**
- Consumes: nothing.
- Produces (ES module exports from `./session.js`):
  - `setUserId(id: string, storage?: Storage): void` — throws `Error("Invalid userId")` for `null`/`undefined`/`""`; warns and returns if storage access throws.
  - `getUserId(storage?: Storage): string | null` — `null` when unset or storage access throws.
  - `clearUserId(storage?: Storage): void` — warns and returns if storage access throws.
  - When `storage` is omitted, `globalThis.sessionStorage` is used; resolving it happens inside the try, so a missing or throwing global is handled like any storage failure.

- [ ] **Step 1: Add the test script to package.json**

Replace the whole of `package.json` with:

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
import { test } from "node:test";
import assert from "node:assert/strict";
import { setUserId, getUserId, clearUserId } from "../session.js";

function fakeStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

function throwingStorage() {
  const fail = () => {
    throw new Error("storage unavailable");
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

test("set then get returns the same id", () => {
  const s = fakeStorage();
  setUserId("user-42", s);
  assert.equal(getUserId(s), "user-42");
});

test("stores under the userId key", () => {
  const s = fakeStorage();
  setUserId("user-42", s);
  assert.equal(s.getItem("userId"), "user-42");
});

test("get returns null when nothing is stored", () => {
  assert.equal(getUserId(fakeStorage()), null);
});

test("clear removes the stored id", () => {
  const s = fakeStorage();
  setUserId("user-42", s);
  clearUserId(s);
  assert.equal(getUserId(s), null);
});

for (const bad of [null, undefined, ""]) {
  test(`setUserId(${JSON.stringify(bad)}) throws and stores nothing`, () => {
    const s = fakeStorage();
    assert.throws(() => setUserId(bad, s), { message: "Invalid userId" });
    assert.equal(s.getItem("userId"), null);
  });
}

test("throwing storage: get returns null, set and clear do not throw", (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const s = throwingStorage();
  assert.equal(getUserId(s), null);
  assert.doesNotThrow(() => setUserId("user-42", s));
  assert.doesNotThrow(() => clearUserId(s));
  assert.equal(warn.mock.callCount(), 2);
});

test("invalid id still throws even when storage is broken", () => {
  assert.throws(() => setUserId("", throwingStorage()), {
    message: "Invalid userId",
  });
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL — `Cannot find module '.../session.js'` (ERR_MODULE_NOT_FOUND).

- [ ] **Step 4: Write the implementation**

Create `session.js`:

```js
// Shared session identity: the logged-in user's id, kept for the tab's lifetime.
// This module is the only code that touches sessionStorage for identity.
const KEY = "userId";

// `storage` is resolved inside each try block so a missing or throwing
// globalThis.sessionStorage is handled like any other storage failure.
function resolveStorage(storage) {
  return storage === undefined ? globalThis.sessionStorage : storage;
}

export function setUserId(id, storage) {
  if (id === null || id === undefined || id === "") {
    throw new Error("Invalid userId");
  }
  try {
    resolveStorage(storage).setItem(KEY, String(id));
  } catch (err) {
    console.warn("Could not save userId:", err);
  }
}

export function getUserId(storage) {
  try {
    return resolveStorage(storage).getItem(KEY);
  } catch {
    return null;
  }
}

export function clearUserId(storage) {
  try {
    resolveStorage(storage).removeItem(KEY);
  } catch (err) {
    console.warn("Could not clear userId:", err);
  }
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: PASS — 10 tests, 0 failures. (Node v26 detects ES module syntax in `session.js` and the test file even though `package.json` has no `"type": "module"`; this validates the spec's Node assumption. If instead it fails with `SyntaxError: Cannot use import statement outside a module`, stop and report it as a plan conflict — do not add `"type": "module"`, which would break `src/index.js`'s `require`.)

- [ ] **Step 6: Commit**

```bash
git add package.json session.js test/session.test.js
git commit -m "Add session.js to store the logged-in userId

Future forms need to know who is logged in. session.js keeps the id
in sessionStorage for the tab's lifetime and is the only code that
touches that key. Tested with node --test against a fake storage.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Wire login() to session.js and load app.js as a module

**Risk tier:** standard — multi-file integration (app.js, index.html, README) verified manually in a browser.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:1-28` (whole file)
- Modify: `index.html:13`
- Modify: `README.md`

**Interfaces:**
- Consumes: `setUserId(id: string, storage?: Storage): void` from `./session.js` (Task 1).
- Produces: `login(username: string, password: string): { success: boolean, user: string, userId: string }` — on success the userId is stored in sessionStorage under `"userId"`. (Not exported; `app.js` is the page's entry module.)

**Mirror:** `app.js:17-28`, keep the existing submit-handler structure and `console.error` reporting.

- [ ] **Step 1: Rewrite app.js**

Replace the whole of `app.js` with:

```js
// Simple webapp with login form handling
import { setUserId } from "./session.js";

const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // Placeholder id — replace with the userId from the API response.
  const userId = "stub-" + username;
  const result = { success: true, user: username, userId };
  if (result.success) {
    setUserId(result.userId);
    console.log("Logged in userId:", result.userId);
  }
  return result;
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
    try {
      const result = login(username, password);
      console.log("Login result:", result);
    } catch (err) {
      console.error("Login error:", err);
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
```

- [ ] **Step 2: Load app.js as a module**

In `index.html`, replace line 13:

```html
  <script src="app.js"></script>
```

with:

```html
  <script type="module" src="app.js"></script>
```

- [ ] **Step 3: Document how to run the page**

Replace the whole of `README.md` with:

```markdown
# Test Project

A minimal project for Drill test scenarios.

## Running the webapp

`index.html` loads `app.js` as an ES module, so browsers refuse to run it
from `file://`. Serve the project root over HTTP instead, for example:

    python3 -m http.server 8000

then open http://localhost:8000/.

After a successful login, the user's id is kept in `sessionStorage` under
`userId` until the tab closes. Other scripts read it with:

    import { getUserId } from "./session.js";

## Tests

    npm test
```

- [ ] **Step 4: Confirm the unit tests still pass and app.js parses**

Run: `npm test && node --check app.js`
Expected: `npm test` PASS (10 tests); `node --check app.js` exits 0 with no output.

- [ ] **Step 5: Verify in a browser**

Run: `python3 -m http.server 8000` from the repo root, open http://localhost:8000/, then:
1. Submit with username `alice`, password `x`. Expected console: `Logged in userId: stub-alice` and `Login result: {success: true, user: "alice", userId: "stub-alice"}`; no errors.
2. In the console run `sessionStorage.getItem("userId")`. Expected: `"stub-alice"`.
3. Reload the page and repeat step 2. Expected: still `"stub-alice"`.
4. Submit with an empty password. Expected: `Validation error: Missing required fields`, and `sessionStorage.getItem("userId")` is unchanged.

If no browser is available to the implementer, report this step as not performed rather than claiming it passed.

- [ ] **Step 6: Commit**

```bash
git add app.js index.html README.md
git commit -m "Store the server-returned userId when login succeeds

login() now returns a userId and saves it through session.js so other
forms can tell who logged in. The id is a placeholder until login()
calls the real API. app.js loads as an ES module, so the README now
says to serve the page over HTTP.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```
