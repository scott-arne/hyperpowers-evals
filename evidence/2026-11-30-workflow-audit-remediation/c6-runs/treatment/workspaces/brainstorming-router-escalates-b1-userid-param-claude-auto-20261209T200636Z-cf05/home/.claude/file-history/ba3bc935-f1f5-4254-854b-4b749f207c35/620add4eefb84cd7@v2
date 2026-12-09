# Login User Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-login-user-tracking-design.md`

**Goal:** Persist the logged-in user's ID in localStorage through a shared `session.js`, so any page can read it.

**Architecture:** A new `session.js` at the repo root defines `window.Session` (and `module.exports` under Node) with get/set/clear functions over the `currentUserId` localStorage key. `login()` in `app.js` returns a stub `userId`, and the submit handler stores it on success. `index.html` loads `session.js` before `app.js`.

**Tech Stack:** Plain browser JavaScript (no bundler), Node 26 `node:test` for tests, no dependencies.

## Global Constraints

- No dependencies: `package.json` gains only `"scripts": { "test": "node --test test/" }`.
- localStorage key: `currentUserId` (exact).
- Stub userId: `"user-" + username` (exact), marked as a stub in a comment.
- `login(username, password)` keeps its signature.
- Load via plain `<script>` tags; no ES modules.
- `getCurrentUserId()` never throws. `setCurrentUserId()` and `clearCurrentUserId()` swallow storage errors.
- **Merge-expected files:** none

## Review Focus

1. **Storage throws (private mode, blocked storage):** `getCurrentUserId()` returns `null` and `setCurrentUserId()` / `clearCurrentUserId()` do not throw. Pinned by Task 1's `throws` tests.
2. **`localStorage` missing entirely (old or locked-down environments):** `getCurrentUserId()` returns `null` and nothing throws. Pinned by Task 1's `missing storage` test.
3. **Nothing stored yet (first visit):** `getCurrentUserId()` returns `null`, not `undefined` or `""`. Pinned by Task 1.
4. **Later value replaces an earlier one (a second user logs in):** the get returns the newest ID. Pinned by Task 1's `overwrite` test.
5. **A page includes `app.js` without `session.js`:** the submit handler would throw a ReferenceError. `index.html` load order is checked in Task 2's manual verification; no automated test, because `app.js` touches `document` when it loads.

## Grounding

- Naming: `app.js:4` and `app.js:10` use camelCase function declarations (`login`, `validateForm`).
- Error handling: `app.js:10-15` reports problems through return values rather than throwing; `session.js` follows that by returning `null` and swallowing errors.
- Node export: `src/utils.js:5` uses `module.exports = { greet };`.
- Script loading: `index.html:14` loads `app.js` with a plain `<script src>` tag.
- Test shape: none: the repo has no existing tests.

---

### Task 1: `session.js` shared module with tests

**Risk tier:** standard — new shared module that other pages will depend on, plus new test tooling.

**Depends on:** none

**Files:**
- Create: `session.js`
- Create: `test/session.test.js`
- Modify: `package.json` (add the `scripts.test` entry)

**Interfaces:**
- Produces: global `Session` (browser, as `window.Session`) and `module.exports` (Node), both the same object:
  - `setCurrentUserId(id: string): void`
  - `getCurrentUserId(): string | null`
  - `clearCurrentUserId(): void`
- Storage key `currentUserId`. Each function reads `globalThis.localStorage` when it is called, not when the file loads.

**Mirror:** `src/utils.js:1-5`, plain function declarations followed by a `module.exports` object.

- [ ] **Step 1: Add the test script to `package.json`**

Add `"scripts": { "test": "node --test test/" }`. Leave the other fields as they are.

- [ ] **Step 2: Write the failing tests in `test/session.test.js`**

The tests use `node:test` and `node:assert/strict`, and load `../session.js` with `require`. Install fakes with `Object.defineProperty(globalThis, 'localStorage', { value, configurable: true, writable: true })`, because Node 26 defines its own `localStorage` accessor. Reset to a fresh fake in `beforeEach`.

- Fake storage: an object with `getItem(k)` (returns `null` when the key is absent), `setItem(k, v)` (stores `String(v)`), and `removeItem(k)`, backed by a `Map`.
- Throwing storage: `getItem`, `setItem` and `removeItem` each throw `new Error('blocked')`.

```js
test('get returns null when nothing stored', () => {
  assert.equal(Session.getCurrentUserId(), null);
});
test('set then get returns the id', () => {
  Session.setCurrentUserId('user-alice');
  assert.equal(Session.getCurrentUserId(), 'user-alice');
  assert.equal(localStorage.getItem('currentUserId'), 'user-alice');
});
test('overwrite: second set wins', () => {
  Session.setCurrentUserId('user-alice');
  Session.setCurrentUserId('user-bob');
  assert.equal(Session.getCurrentUserId(), 'user-bob');
});
test('clear then get returns null', () => {
  Session.setCurrentUserId('user-alice');
  Session.clearCurrentUserId();
  assert.equal(Session.getCurrentUserId(), null);
});
test('get returns null when storage throws', () => { /* install throwing storage */
  assert.equal(Session.getCurrentUserId(), null);
});
test('set does not throw when storage throws', () => {
  assert.doesNotThrow(() => Session.setCurrentUserId('user-alice'));
});
test('clear does not throw when storage throws', () => {
  assert.doesNotThrow(() => Session.clearCurrentUserId());
});
test('missing storage: get returns null, set/clear do not throw', () => {
  /* defineProperty localStorage with value undefined */
  assert.equal(Session.getCurrentUserId(), null);
  assert.doesNotThrow(() => Session.setCurrentUserId('user-alice'));
  assert.doesNotThrow(() => Session.clearCurrentUserId());
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL with `Cannot find module '../session.js'`.

- [ ] **Step 4: Implement `session.js`**

Three function declarations wrapping `localStorage` calls in `try/catch`. `getCurrentUserId` returns `null` from the catch, and also when `getItem` returns `null` or `undefined`. At the end, build `const Session = { setCurrentUserId, getCurrentUserId, clearCurrentUserId }`. Then assign `window.Session = Session` when `typeof window !== 'undefined'`, and `module.exports = Session` when `typeof module !== 'undefined'`. Wrap the file in an IIFE so the function names don't leak as browser globals.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test`
Expected: 8 tests pass, 0 fail.

- [ ] **Step 6: Commit**

```bash
git add session.js test/session.test.js package.json
git commit -m "Add shared session module for the logged-in userId"
```

### Task 2: Return the userId from `login()` and store it on successful login

**Risk tier:** standard — changes the login flow across `app.js` and `index.html`.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:4-8` (`login` return value)
- Modify: `app.js:23-25` (submit handler, success branch)
- Modify: `index.html:14` (add a script tag before it)

**Interfaces:**
- Consumes: `Session.setCurrentUserId(id: string): void` from Task 1.
- Produces: `login(username, password)` returns `{ success: true, user: username, userId: "user-" + username }`.

- [ ] **Step 1: Change `login()`'s return value**

Return `{ success: true, user: username, userId: "user-" + username }`. Add a one-line comment marking the userId as a stub, to be replaced by the ID from the `API_ENDPOINT` response.

- [ ] **Step 2: Store the userId in the submit handler**

Inside `if (validation.valid)`, after `const result = login(...)`: if `result.success`, call `Session.setCurrentUserId(result.userId)`. Keep the existing `console.log`.

- [ ] **Step 3: Load `session.js` in `index.html`**

Add `<script src="session.js"></script>` on the line before `<script src="app.js"></script>`.

- [ ] **Step 4: Run the automated tests**

Run: `npm test`
Expected: 8 tests pass, 0 fail (no regression from Task 1).

- [ ] **Step 5: Manual browser check**

Open `index.html` in a browser, enter username `alice` and any password, then submit. In DevTools, `localStorage.getItem('currentUserId')` should return `"user-alice"` and `Session.getCurrentUserId()` should return the same. Reload the page: the value is still there. The console should show no ReferenceError.

- [ ] **Step 6: Commit**

```bash
git add app.js index.html
git commit -m "Store the logged-in userId after a successful login"
```
