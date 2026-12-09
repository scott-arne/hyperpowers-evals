# Login userId and Tab Session Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-login-userid-session-design.md`

**Goal:** After a successful login, store the user's id for the rest of the tab's life, so any script can read it with `Session.getCurrentUserId()`.

**Architecture:** A new plain script, `session.js`, defines a global `Session` built by `createSession(storage)` on top of `sessionStorage`, with an in-memory fallback. `login()` in `app.js` returns a `userId`, and the form's submit handler stores it via `Session`. Both files also export for Node so `node:test` can unit-test them.

**Tech Stack:** Plain browser JavaScript (no build step, no modules in the browser), Node built-in `node:test` / `node:assert` for tests.

## Global Constraints

- No new dependencies. Tests use `node:test` and `node:assert` only. `node --test` needs Node 18+, and the local Node is v26.
- The visible page does not change (no new buttons or fields).
- `login` keeps the parameters `(username, password)`.
- Storage key: `currentUserId`. Stand-in id: `"user-" + username`.
- Both scripts stay loadable by a plain `<script>` tag. Node exports go behind `typeof module !== "undefined"`.
- **Merge-expected files:** none

## Review Focus

1. **Storage throws after loading** (quota exceeded, storage revoked mid-session): set, get and clear must still not throw. They fall back to memory. Test in Task 1: `falls back to memory when setItem throws on the real key`.
2. **Reading `sessionStorage` itself throws** (some browsers throw `SecurityError` just for accessing `window.sessionStorage` when storage is blocked): the browser bootstrap must catch this and use the fallback. Covered by the bootstrap invariant in Task 1, Step 3, and the manual check in Task 2.
3. **A second login in the same tab**: the new id replaces the old one. Test in Task 1: `set twice keeps the latest id`.
4. **Clearing when nothing is stored**: no throw, and get still returns `null`. Test in Task 1: `clear with nothing stored is a no-op`.
5. **A non-string id passed to set**: get returns its string form, so the same id reads back the same way from storage and from the fallback. Test in Task 1: `set stores ids as strings`.

## Grounding

- Naming (camelCase function declarations): `app.js:4-15`, `login` and `validateForm`.
- CommonJS export shape: `src/utils.js:5`, `module.exports = { greet };`.
- Error handling: `app.js:10-15`, which returns result objects rather than throwing. There is no existing pattern for `try/catch` or storage fallbacks.
- Test shape: no existing tests or test runner.

---

### Task 1: `session.js` with `createSession` and the test runner

**Risk tier:** standard: new script plus test infrastructure.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add `"scripts": { "test": "node --test" }`)

**Interfaces:**
- Produces: `createSession(storage) -> { setCurrentUserId(id): void, getCurrentUserId(): string | null, clearCurrentUser(): void }`. `storage` is any object with `getItem`/`setItem`/`removeItem`, or `undefined`.
- Produces (browser): global `Session`, the result of `createSession` applied to the page's `sessionStorage`.
- Produces (Node): `module.exports = { createSession }`.

**Mirror:** `src/utils.js:5` for the export line.

- [ ] **Step 1: Add the test script to `package.json`** — `"scripts": { "test": "node --test" }`. Leave the other fields alone.

- [ ] **Step 2: Write the failing tests in `test/session.test.js`**

Use `const { test } = require("node:test")`, `const assert = require("node:assert/strict")`, `const { createSession } = require("../session.js")`. Write a fake storage helper backed by a `Map`, with `getItem` returning `null` for missing keys, `setItem(k, v)` storing `String(v)`, and `removeItem`.

```js
test("get returns null before anything is set", () => {
  assert.equal(createSession(fakeStorage()).getCurrentUserId(), null);
});
test("set then get returns the id", () => {
  const s = createSession(fakeStorage());
  s.setCurrentUserId("user-alice");
  assert.equal(s.getCurrentUserId(), "user-alice");
});
test("set writes to storage under currentUserId", () => {
  const store = fakeStorage();
  createSession(store).setCurrentUserId("user-alice");
  assert.equal(store.getItem("currentUserId"), "user-alice");
});
test("clear then get returns null", () => { /* set "user-alice", clear, assert null */ });
test("clear with nothing stored is a no-op", () => { /* clear on fresh session does not throw; get is null */ });
test("set twice keeps the latest id", () => { /* set "user-a", set "user-b", get === "user-b" */ });
test("set stores ids as strings", () => { /* set 42, get === "42" (strictEqual) */ });
test("falls back to memory when storage probe throws", () => {
  // storage whose setItem always throws
  const s = createSession({ getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); }, removeItem() { throw new Error("x"); } });
  assert.doesNotThrow(() => s.setCurrentUserId("user-alice"));
  assert.equal(s.getCurrentUserId(), "user-alice");
  s.clearCurrentUser();
  assert.equal(s.getCurrentUserId(), null);
});
test("createSession(undefined) behaves like the fallback", () => { /* same three assertions as above */ });
test("falls back to memory when setItem throws on the real key", () => {
  // probe succeeds, but setItem("currentUserId", …) throws
  const store = fakeStorage();
  const realSet = store.setItem.bind(store);
  store.setItem = (k, v) => { if (k === "currentUserId") throw new Error("quota"); realSet(k, v); };
  const s = createSession(store);
  assert.doesNotThrow(() => s.setCurrentUserId("user-alice"));
  assert.equal(s.getCurrentUserId(), "user-alice");
});
```

Write out the bodies sketched in comments with the values shown.

- [ ] **Step 3: Run the tests and confirm they fail** — `npm test`. They should fail with `Cannot find module '../session.js'`.

- [ ] **Step 4: Implement `createSession(storage)` in `session.js`**

Invariants:
- Key `currentUserId`. Probe key `__session_probe__`: at creation, write and then remove it inside `try/catch`. If `storage` is undefined or the probe throws, the session uses memory only.
- Ids are stored as `String(id)`. `getCurrentUserId` returns `null`, never `undefined`, when nothing is stored.
- Every storage call is wrapped in `try/catch`. If a call throws after a successful probe, switch to memory for the rest of the session (seed memory with the value being set). No method ever throws.
- Browser bootstrap at the bottom of the file: read `globalThis.sessionStorage` inside `try/catch` (treat a throw as `undefined`), then assign `globalThis.Session = createSession(thatValue)`.
- Then `if (typeof module !== "undefined") module.exports = { createSession };`.

- [ ] **Step 5: Run the tests and confirm they pass** — `npm test`. All 10 tests should pass.

- [ ] **Step 6: Commit**

```bash
git add session.js test/session.test.js package.json
git commit -m "Add session.js tab session store with node:test suite"
```

### Task 2: `login` returns a userId and the form stores it

**Risk tier:** standard: changes `login`'s return value and wiring across `app.js` and `index.html`.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:4-8` (`login`), `app.js:17-29` (submit handler), plus an export block at the end
- Modify: `index.html:13` (script tags)
- Create: `test/login.test.js`

**Interfaces:**
- Consumes: global `Session.setCurrentUserId(id)` from Task 1 (browser only).
- Produces: `login(username, password) -> { success: true, user: string, userId: string }`.
- Produces (Node): `module.exports = { login, validateForm }`.

**Mirror:** `src/utils.js:5` for the export line, and `app.js:10-15` for the result-object style.

- [ ] **Step 1: Write the failing test in `test/login.test.js`**

```js
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { login } = require("../app.js");

test("login returns the user and a stand-in userId", () => {
  assert.deepEqual(login("alice", "pw"), { success: true, user: "alice", userId: "user-alice" });
});
```

- [ ] **Step 2: Run the tests and confirm this one fails** — `npm test`. Requiring `app.js` currently throws `ReferenceError: document is not defined`, or once guarded, `login` is not exported.

- [ ] **Step 3: Update `app.js`**
- `login`: same parameters. Returns `{ success: true, user: username, userId: "user-" + username }`. Add a comment saying the userId stands in for the id the API at `API_ENDPOINT` will return. Keep the `console.log("Logging in:", username)` line.
- Submit handler: after `const result = login(...)`, if `result.success`, call `Session.setCurrentUserId(result.userId)`, then keep the existing `console.log("Login result:", result)`. Do nothing to the session when login fails.
- Wrap the `document.getElementById("login-form").addEventListener(...)` block in `if (typeof document !== "undefined") { … }`.
- At the end: `if (typeof module !== "undefined") module.exports = { login, validateForm };`.

- [ ] **Step 4: Update `index.html`** — add `<script src="session.js"></script>` on the line immediately before `<script src="app.js"></script>`.

- [ ] **Step 5: Run the tests and confirm they all pass** — `npm test`. All 11 tests (10 session, 1 login) should pass.

- [ ] **Step 6: Manual browser check.** Open `index.html` in a browser (e.g. `python3 -m http.server` from the repo root, then `http://localhost:8000/`). Submit `alice` / `pw`. In the console:
  - `Session.getCurrentUserId()` returns `"user-alice"`.
  - After a reload it still returns `"user-alice"`.
  - In a new tab at the same URL it returns `null`.
  - No errors appear in the console.

  Record the results in the task report. If no browser is available, say so in the report instead of claiming the check passed.

- [ ] **Step 7: Commit**

```bash
git add app.js index.html test/login.test.js
git commit -m "Return userId from login and store it in the tab session"
```
