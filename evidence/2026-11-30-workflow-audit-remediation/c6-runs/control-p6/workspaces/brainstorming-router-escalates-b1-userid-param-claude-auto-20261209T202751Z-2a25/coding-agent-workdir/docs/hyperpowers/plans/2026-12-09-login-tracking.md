# Login Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-login-tracking-design.md`

**Goal:** `login()` returns a `userId`, and each successful login is recorded through a separate `recordLogin(userId)`.

**Architecture:** The login logic moves out of `app.js` into `auth.mjs` so tests can import it without a DOM. A new `tracking.mjs` holds `recordLogin`. `app.js` becomes an ES module that wires the form to both, and `index.html` loads it with `type="module"`.

**Tech Stack:** Browser ES modules, Node v26 built-in test runner (`node:test`, `node:assert/strict`), no dependencies.

## Global Constraints

- No new npm dependencies. Tests use `node:test` and `node:assert/strict` only.
- The new modules are `auth.mjs` and `tracking.mjs` at the repo root, next to `app.js`. Nothing in `src/` changes.
- `package.json` stays CommonJS: do not add `"type": "module"`.
- `login(username, password)` keeps its signature.
- The stub userId is exactly `"user-" + username`.
- The tracking log entry is `logger.info("[login]", { userId, timestamp })`, where `timestamp` is `new Date().toISOString()`.
- **Merge-expected files:** `package.json`

## Review Focus

1. **Usernames with spaces or symbols:** the userId is still `"user-" + username`, unchanged (test in Task 1).
2. **Default logger:** calling `recordLogin(id)` without a logger writes through `console.info` (test in Task 2).
3. **Timestamp freshness:** `timestamp` is the time of the call, not a fixed or cached value (test in Task 2).
4. **Repeated logins:** two calls produce two entries, one per call (test in Task 2).
5. **Non-string falsy userId (`0`, `false`):** the spec only names `undefined`, `null` and `""` as missing. A numeric `0` is not one of them and must be recorded, not thrown (test in Task 2).

## Grounding

- Naming and function style: `src/utils.js:1-5`. camelCase function declarations with a named export object. The new modules use ESM `export function` in the same style.
- Existing login stub being replaced: `app.js:4-8`.
- Error handling: `app.js:10-15` returns error objects for validation. `none: no existing pattern for throwing`. `recordLogin` throws `TypeError` because the spec says so.
- Test shape: `none: no existing tests or test runner in the repo`.

---

### Task 1: `auth.mjs` with `login()` returning a userId, plus the test runner

**Risk tier:** standard — creates a new module and adds the test script to `package.json`

**Depends on:** none

**Files:**
- Create: `auth.mjs`
- Create: `test/auth.test.mjs`
- Modify: `package.json` (add `"scripts": { "test": "node --test" }`)

**Interfaces:**
- Consumes: nothing
- Produces: `export function login(username: string, password: string): { success: true, userId: string, user: string }`, from `auth.mjs`

**Mirror:** `app.js:4-8`. Move this function in its current shape: keep the `API_ENDPOINT` constant and the stub comment beside it.

- [ ] **Step 1: Write the failing tests in `test/auth.test.mjs`**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { login } from "../auth.mjs";

test("login succeeds and returns a non-empty string userId", () => {
  const r = login("alice", "pw");
  assert.equal(r.success, true);
  assert.equal(typeof r.userId, "string");
  assert.ok(r.userId.length > 0);
  assert.equal(r.user, "alice");
});

test("login returns the same userId for the same username", () => {
  assert.equal(login("alice", "a").userId, login("alice", "b").userId);
});

test("login stub userId is 'user-' + username, including spaces and symbols", () => {
  assert.equal(login("alice", "pw").userId, "user-alice");
  assert.equal(login("a b@c", "pw").userId, "user-a b@c");
});
```

- [ ] **Step 2: Run, expect failure**

Run: `node --test test/auth.test.mjs`
Expected: FAIL, cannot find module `auth.mjs`.

- [ ] **Step 3: Implement `login(username, password)` in `auth.mjs`**

Move `API_ENDPOINT` and the body of `app.js:4-8` here and export the function. Return `{ success: true, userId: "user-" + username, user: username }`. Put this comment on the userId line: `// Stub: replace with the user ID returned by the login API`. Keep the existing `console.log("Logging in:", username)`. Do not edit `app.js` in this task; Task 3 removes its copy.

- [ ] **Step 4: Add the test script to `package.json`**

Add `"scripts": { "test": "node --test" }`. Leave every other field alone.

- [ ] **Step 5: Run, expect pass**

Run: `npm test`
Expected: 3 tests pass, 0 fail, and no "Reparsing as ES module" warning.

- [ ] **Step 6: Commit**

```bash
git add auth.mjs test/auth.test.mjs package.json
git commit -m "feat: login returns a userId (stub)"
```

### Task 2: `tracking.mjs` with `recordLogin()`

**Risk tier:** standard — new module that defines the tracking contract

**Depends on:** none

**Files:**
- Create: `tracking.mjs`
- Create: `test/tracking.test.mjs`

**Interfaces:**
- Consumes: nothing
- Produces: `export function recordLogin(userId: string, logger = console): void`, from `tracking.mjs`. It throws `TypeError` when `userId` is `undefined`, `null` or `""`.

- [ ] **Step 1: Write the failing tests in `test/tracking.test.mjs`**

Use a fake logger `{ info: t.mock.fn() }` (where `t` is the test context) unless a test says otherwise.

- `records one [login] entry with userId and ISO timestamp`: call `recordLogin("user-alice", logger)`. Assert `logger.info.mock.callCount() === 1`, `args[0] === "[login]"` and `args[1].userId === "user-alice"`. Assert `new Date(args[1].timestamp).toISOString() === args[1].timestamp`.
- `timestamp is the time of the call`: take `before = Date.now()`, call it, take `after = Date.now()`. Assert `before <= Date.parse(timestamp) <= after`.
- `two calls record two entries`: call it with `"u1"`, then `"u2"`. Assert `callCount() === 2` and the userIds come out in order `["u1", "u2"]`.
- `defaults to console.info`: `t.mock.method(console, "info", () => {})`, call `recordLogin("u1")` with no logger, and assert `console.info.mock.callCount() === 1`.
- `throws TypeError for missing userId`: for each of `undefined`, `null` and `""`, `assert.throws(() => recordLogin(v, logger), TypeError)`. Then assert `logger.info.mock.callCount() === 0`.
- `records a numeric 0 userId`: `recordLogin(0, logger)` does not throw, and `args[1].userId === 0`.

- [ ] **Step 2: Run, expect failure**

Run: `node --test test/tracking.test.mjs`
Expected: FAIL, cannot find module `tracking.mjs`.

- [ ] **Step 3: Implement `recordLogin(userId, logger = console)` in `tracking.mjs`**

Treat `userId` as missing only for `undefined`, `null` and `""`; a plain truthiness check would reject `0`. Error message: `"recordLogin requires a userId"`.

- [ ] **Step 4: Run, expect pass**

Run: `npm test` (if Task 1 has not landed yet: `node --test test/tracking.test.mjs`)
Expected: all tracking tests pass, 0 fail.

- [ ] **Step 5: Commit**

```bash
git add tracking.mjs test/tracking.test.mjs
git commit -m "feat: add recordLogin tracking module"
```

### Task 3: Wire the form to `login` and `recordLogin`

**Risk tier:** standard — changes how the page loads its script and the login flow

**Depends on:** Task 1, Task 2

**Files:**
- Modify: `app.js:1-29`
- Modify: `index.html:13`

**Interfaces:**
- Consumes: `login` from `./auth.mjs` and `recordLogin` from `./tracking.mjs`, as specified in Task 1 and Task 2.
- Produces: nothing other modules use.

- [ ] **Step 1: Make `app.js` an ES module**

Delete `API_ENDPOINT` and `login` (lines 1-8, now in `auth.mjs`). Add `import { login } from "./auth.mjs";` and `import { recordLogin } from "./tracking.mjs";` at the top. Keep `validateForm` unchanged.

- [ ] **Step 2: Record successful logins in the submit handler**

After `const result = login(username, password);`, call `recordLogin(result.userId)` only when `result.success` is true, then keep the existing `console.log("Login result:", result)`.

- [ ] **Step 3: Load it as a module**

In `index.html`, change `<script src="app.js"></script>` to `<script type="module" src="app.js"></script>`.

- [ ] **Step 4: Verify**

Run: `npm test`
Expected: all tests from Tasks 1 and 2 pass.

Run: `node --check app.js`. ESM syntax is detected automatically, so this checks the file's syntax only, and it does not run the DOM code.
Expected: exit 0.

Manual browser check: run `npx --yes serve -l 3000 .` and open `http://localhost:3000`. Submit username `alice`, password `x`. Expected console output, in order: `Logging in: alice`, then `[login] { userId: "user-alice", timestamp: "<ISO time>" }`, then `Login result: { success: true, userId: "user-alice", user: "alice" }`. Submit with an empty password: expect `Validation error: Missing required fields` and no `[login]` entry. If no browser is available, say so in the task report and do not claim this check passed.

- [ ] **Step 5: Commit**

```bash
git add app.js index.html
git commit -m "feat: record successful logins from the login form"
```
