# User Session (userId tracking) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-user-session-design.md`

**Goal:** Store the logged-in user's ID in a shared `Session` module that persists in localStorage until logout and that any page script can read.

**Architecture:** A new plain-script file `session.js` (repo root, beside `app.js`) defines `createSession(storage)` and a browser global `Session`, and exports `Session` plus `createSession` for Node. `index.html` loads it before `app.js`. `app.js`'s stub `login()` returns a `userId`, the submit handler stores it, and a new `logout()` clears it.

**Tech Stack:** Plain browser JavaScript (no build, no modules), Node's built-in `node:test` and `node:assert` for unit tests (Node 18+; local is v26).

## Global Constraints

- localStorage key is exactly `userId`.
- `Session.getUserId()` returns `null` (not `undefined`, not `""`) when no ID is stored.
- Stub login result is exactly `{ success: true, userId: "user-" + username }`; `login(username, password)` keeps its signature.
- No new dependencies. Tests run with `npm test`, which is `node --test`.
- No UI changes beyond the added `<script src="session.js"></script>` tag. No logout button.
- `session.js` must load as a plain `<script>` (no `import`/`export` syntax).
- **Merge-expected files:** none

## Review Focus

1. **localStorage methods throw** (Safari private mode, quota): login must still succeed and `getUserId()` must return the ID set in this page load. Pinned in Task 1 (`falls back to memory when storage throws`).
2. **Reading `window.localStorage` itself throws** (storage disabled by browser policy): `session.js` must still define `Session` instead of failing to load. Pinned in Task 1 (`createSession(undefined) works in memory`) plus the guarded lookup in Step 3.
3. **Overwriting:** a second login as another user must replace the stored ID, not keep the first. Pinned in Task 1 (`set replaces a previous ID`).
4. **Login after logout:** `clear()` then `setUserId()` must store the new ID, including in fallback mode. Pinned in Task 1 (`clear then set stores the new ID`).
5. **Reload persistence:** a new `createSession` over the same storage must see the earlier ID. Pinned in Task 1 (`ID persists across session instances`).

## Grounding

- Naming: `src/utils.js:1-3`, camelCase function declarations; `app.js:4-8`, the `login` stub style with a comment marking the stub.
- Node export: `src/utils.js:5`, `module.exports = { ... }` object export.
- Script loading: `index.html:13`, a single plain `<script src="app.js"></script>` at the end of `<body>`.
- Error handling: none: no existing pattern for try/catch or storage errors in this repo.
- Test shape: none: the repo has no tests or test runner.

---

### Task 1: `session.js` module with unit tests

**Risk tier:** standard — new module that other code will depend on, plus new test infrastructure.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add `"scripts": { "test": "node --test" }`)

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `createSession(storage)`: `storage` is an object with `getItem(key)`, `setItem(key, value)`, `removeItem(key)` (Web Storage shape), or `undefined`/`null`. Returns `{ setUserId(id): void, getUserId(): string | null, clear(): void }`.
  - Browser global `Session` = `createSession(<window.localStorage, or undefined if reading it throws or window is absent>)`.
  - In Node: `module.exports = { Session, createSession }`.

**Mirror:** `src/utils.js:1-5`, function declaration plus `module.exports` object.

- [ ] **Step 1: Write the failing tests in `test/session.test.js`**

Use `const test = require('node:test'); const assert = require('node:assert');` and `const { createSession } = require('../session.js');`. Define a helper `fakeStorage()` returning a Map-backed object with `getItem` (returns `null` for missing keys, like real localStorage), `setItem`, `removeItem`, and a helper `throwingStorage()` whose three methods all `throw new Error('denied')`.

```js
test('getUserId returns null when empty', () => {
  assert.strictEqual(createSession(fakeStorage()).getUserId(), null);
});
test('set then get returns the ID', () => {
  const s = createSession(fakeStorage());
  s.setUserId('user-alice');
  assert.strictEqual(s.getUserId(), 'user-alice');
});
test('stores under the userId key', () => {
  const st = fakeStorage();
  createSession(st).setUserId('user-alice');
  assert.strictEqual(st.getItem('userId'), 'user-alice');
});
test('set replaces a previous ID', () => {
  const s = createSession(fakeStorage());
  s.setUserId('user-alice'); s.setUserId('user-bob');
  assert.strictEqual(s.getUserId(), 'user-bob');
});
test('clear removes the ID', () => {
  const st = fakeStorage(); const s = createSession(st);
  s.setUserId('user-alice'); s.clear();
  assert.strictEqual(s.getUserId(), null);
  assert.strictEqual(st.getItem('userId'), null);
});
test('clear then set stores the new ID', () => {
  const s = createSession(fakeStorage());
  s.setUserId('user-alice'); s.clear(); s.setUserId('user-bob');
  assert.strictEqual(s.getUserId(), 'user-bob');
});
test('ID persists across session instances', () => {
  const st = fakeStorage();
  createSession(st).setUserId('user-alice');
  assert.strictEqual(createSession(st).getUserId(), 'user-alice');
});
test('falls back to memory when storage throws', () => {
  const s = createSession(throwingStorage());
  assert.doesNotThrow(() => s.setUserId('user-alice'));
  assert.strictEqual(s.getUserId(), 'user-alice');
  assert.doesNotThrow(() => s.clear());
  assert.strictEqual(s.getUserId(), null);
  s.setUserId('user-bob');
  assert.strictEqual(s.getUserId(), 'user-bob');
});
test('createSession(undefined) works in memory', () => {
  const s = createSession(undefined);
  assert.strictEqual(s.getUserId(), null);
  s.setUserId('user-alice');
  assert.strictEqual(s.getUserId(), 'user-alice');
});
test('module exports a ready Session in Node', () => {
  const { Session } = require('../session.js');
  assert.strictEqual(typeof Session.getUserId, 'function');
  assert.strictEqual(Session.getUserId(), null);
});
```

- [ ] **Step 2: Add the test script and run the tests to verify they fail**

Add `"scripts": { "test": "node --test" }` to `package.json`.
Run: `npm test`
Expected: FAIL with `Cannot find module '../session.js'`.

- [ ] **Step 3: Implement `session.js`**

- `function createSession(storage)` keeps an in-memory `memory` variable (initially `null`) and a `KEY = 'userId'` constant.
- `setUserId(id)`: always set `memory = id`, then try `storage.setItem(KEY, id)`; swallow errors (and skip when `storage` is falsy).
- `getUserId()`: if `storage` is truthy, try `storage.getItem(KEY)`; if that succeeds and returns a non-null value, return it. Otherwise (no storage, threw, or `null`) return `memory`. This keeps the in-memory value authoritative only when storage cannot answer.
- `clear()`: set `memory = null`, try `storage.removeItem(KEY)`, swallow errors.
- Browser storage lookup is its own guarded step: `let browserStorage; try { browserStorage = typeof window !== 'undefined' ? window.localStorage : undefined; } catch (e) { browserStorage = undefined; }`, then `const Session = createSession(browserStorage);`.
- End with `if (typeof module !== 'undefined' && module.exports) { module.exports = { Session, createSession }; }`.
- Top-level `const`/`function` declarations in a classic script become page-wide bindings, so `Session` is reachable from `app.js` without assigning to `window`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test`
Expected: `# pass 10`, `# fail 0`.

- [ ] **Step 5: Commit**

```bash
git add session.js test/session.test.js package.json
git commit -m "Add Session module for storing the logged-in user's ID"
```

### Task 2: Wire `Session` into the login page

**Risk tier:** standard — multi-file integration (`index.html`, `app.js`) with no automated test; verified by hand.

**Depends on:** Task 1

**Files:**
- Modify: `index.html:13` (add `<script src="session.js"></script>` on the line before the `app.js` tag)
- Modify: `app.js:4-8` (stub return value)
- Modify: `app.js:22-25` (submit handler success branch)
- Modify: `app.js` (add `logout()` after `login()`)

**Interfaces:**
- Consumes: global `Session` with `setUserId(id)`, `getUserId()`, `clear()` from Task 1.
- Produces: `login(username, password)` returns `{ success: true, userId: "user-" + username }`; global `logout(): void` that calls `Session.clear()`.

**Mirror:** `app.js:4-8`, keep the stub comment and `console.log` style.

- [ ] **Step 1: Add the script tag**

In `index.html`, load `session.js` immediately before `app.js` so `Session` exists when `app.js` runs.

- [ ] **Step 2: Change the stub's return value**

`login(username, password)` keeps its signature and log line; it returns exactly `{ success: true, userId: "user-" + username }`. Update the stub comment to say the real API would return the userId.

- [ ] **Step 3: Store the ID on success and log it**

In the submit handler's valid branch, after `const result = login(username, password);`: if `result.success`, call `Session.setUserId(result.userId)` and `console.log("Logged in:", result.userId)`. Keep the existing `console.log("Login result:", result)`.

- [ ] **Step 4: Add `logout()`**

`function logout()` in `app.js`, placed after `login()`: calls `Session.clear()` and `console.log("Logged out")`. Not wired to any UI.

- [ ] **Step 5: Verify unit tests still pass**

Run: `npm test`
Expected: `# pass 10`, `# fail 0`.

- [ ] **Step 6: Verify in a browser by hand**

Run: `npx --yes http-server -p 8080 .` (or open `index.html` directly from disk). In the browser:
1. Submit username `alice`, any password. Console shows `Logged in: user-alice`; `Session.getUserId()` in the console returns `"user-alice"`; `localStorage.getItem('userId')` returns `"user-alice"`.
2. Reload the page. `Session.getUserId()` still returns `"user-alice"`.
3. Run `logout()` in the console. `Session.getUserId()` returns `null`.
4. Submit with an empty password. Console shows `Validation error: Missing required fields`; `Session.getUserId()` is unchanged.

Expected: all four checks behave as described, and no errors appear in the console on page load.

- [ ] **Step 7: Commit**

```bash
git add index.html app.js
git commit -m "Store userId from login in Session and add logout()"
```
