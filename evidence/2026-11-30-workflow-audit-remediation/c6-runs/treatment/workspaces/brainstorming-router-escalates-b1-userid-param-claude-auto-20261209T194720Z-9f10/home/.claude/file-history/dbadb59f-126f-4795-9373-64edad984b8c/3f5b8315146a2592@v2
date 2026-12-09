# Login userId Session Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-09-login-userid-session-design.md`

**Goal:** After a successful login, keep the userId in `localStorage` until logout, behind a small ES module that any form can import.

**Architecture:** A new `session.mjs` module exposes `createSession(storage)` and a ready-made `session` backed by `localStorage`. Every storage call is wrapped so failures log a warning and never throw. `app.js` becomes an ES module: `login()` returns a stub `userId`, and the submit handler stores it.

**Tech Stack:** Plain browser JavaScript (ES modules, no build step); Node 26 built-in `node:test` / `node:assert` for tests.

## Global Constraints

- No new dependencies.
- Storage key is exactly `"userId"`.
- Stub userId is exactly `"stub-" + username`.
- `package.json` must not gain a `"type"` field (the CommonJS files in `src/` must keep working); the new module uses the `.mjs` extension instead.
- The page must be served over HTTP (for example `npx serve`); browsers block ES modules loaded from `file://`.
- Storage failures never block login and never throw out of a session method.
- The stored userId is for tracking only; no code may use it for authorization.
- **Merge-expected files:** none

## Review Focus

1. **Storage throws** (private mode, quota, disabled): login still completes and `getUserId()` returns `null`. Pinned by `storage that throws` tests in Task 1.
2. **`setUserId` called with `null` or `undefined`** (e.g. a future API response with no id): Web Storage would save the string `"undefined"`, which later reads as a real id. Expected: nothing bogus is stored. Plan call: `setUserId(null | undefined)` behaves like `clearUserId()`. Pinned by a Task 1 test.
3. **A second login by a different user** in the same browser: the new id replaces the old one. Pinned by a Task 1 test.
4. **Importing under Node, where `localStorage` is missing:** the import must not throw. Pinned by a Task 1 test.
5. **Failed login (`success` false):** nothing is stored. The stub always succeeds and `app.js` is not unit-tested (spec, Testing), so Task 2 checks this by reading the code: `setUserId` is called only inside the `result.success` branch.

## Grounding

- Naming and function style: `src/utils.js:1-5`. camelCase, `function` declarations, one module per file.
- Error handling: `app.js:11-13` returns an error object instead of throwing, and `app.js:26` reports with `console.error`. The session module follows the same don't-throw approach, using `console.warn`.
- Module syntax: `none: no existing ES module in the repo` (`src/` is CommonJS, see `src/utils.js:5`).
- Test shape: `none: no existing tests or test runner`.

---

### Task 1: Session module with unit tests

**Risk tier:** standard — new module plus new test infrastructure that later forms will depend on

**Depends on:** none

**Files:**
- Create: `session.mjs`
- Create: `tests/session.test.mjs`
- Modify: `package.json` (add a `scripts` block; keep every other field, add no `"type"`)

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `export function createSession(storage)` → `{ getUserId(): string | null, setUserId(id: string | null | undefined): void, clearUserId(): void }`. `storage` is any object with `getItem(key)`, `setItem(key, value)` and `removeItem(key)`, or `undefined`.
  - `export const session = createSession(globalThis.localStorage)`.

**Invariants:**
- Key is `"userId"`.
- No session method ever throws. Any error from `storage`, including `storage` being `undefined`, is caught and reported with one `console.warn` that starts with `"session:"`. After an error, `getUserId()` returns `null` and `setUserId`/`clearUserId` return `undefined`.
- `setUserId(null)` and `setUserId(undefined)` behave exactly like `clearUserId()`.
- `getUserId()` returns `null` when nothing is stored (Web Storage `getItem` already returns `null`).
- Importing the module never throws, with or without `localStorage`.

- [ ] **Step 1: Add the test script to `package.json`**

Add `"scripts": { "test": "node --test tests/" }`. Leave `name`, `version`, `description` and `main` unchanged.

- [ ] **Step 2: Write the failing tests in `tests/session.test.mjs`**

Use `import { test } from "node:test"`, `import assert from "node:assert/strict"`, and `import { createSession, session } from "../session.mjs"`. Define two helpers in the test file:
- `fakeStorage()`: a `Map`-backed object with `getItem` (returning `null` for a missing key), `setItem` (storing `String(value)`) and `removeItem`.
- `throwingStorage()`: an object whose three methods all throw `new Error("blocked")`.

Silence warnings in the throwing tests with `t.mock.method(console, "warn", () => {})`, and assert they fired.

```js
test("set then get returns the id", () => {
  const s = createSession(fakeStorage());
  s.setUserId("stub-alice");
  assert.equal(s.getUserId(), "stub-alice");
});

test("get with nothing stored returns null", () => {
  assert.equal(createSession(fakeStorage()).getUserId(), null);
});

test("clear then get returns null", () => {
  const s = createSession(fakeStorage());
  s.setUserId("stub-alice");
  s.clearUserId();
  assert.equal(s.getUserId(), null);
});

test("second set replaces the first", () => {
  const s = createSession(fakeStorage());
  s.setUserId("stub-alice");
  s.setUserId("stub-bob");
  assert.equal(s.getUserId(), "stub-bob");
});

test("setUserId with null or undefined clears instead of storing", () => {
  const store = fakeStorage();
  const s = createSession(store);
  s.setUserId("stub-alice");
  s.setUserId(undefined);
  assert.equal(s.getUserId(), null);
  assert.equal(store.getItem("userId"), null);
  s.setUserId("stub-alice");
  s.setUserId(null);
  assert.equal(s.getUserId(), null);
});

test("storage that throws: no method throws, get returns null, warns", (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const s = createSession(throwingStorage());
  assert.doesNotThrow(() => s.setUserId("stub-alice"));
  assert.doesNotThrow(() => s.clearUserId());
  assert.equal(s.getUserId(), null);
  assert.equal(warn.mock.callCount(), 3);
  assert.match(String(warn.mock.calls[0].arguments[0]), /^session:/);
});

test("default session under Node (no localStorage) imports and degrades", (t) => {
  t.mock.method(console, "warn", () => {});
  assert.doesNotThrow(() => session.setUserId("stub-alice"));
  assert.equal(session.getUserId(), null);
});
```

Note for the last test: under Node 26 without `--localstorage-file`, `globalThis.localStorage` is `undefined`, and Node prints an `ExperimentalWarning` the first time it is read (checked while writing this plan). That warning is expected test output. Reaching this test at all shows the import did not throw. Don't add `--localstorage-file` to the test script.

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL, with an error that `../session.mjs` cannot be found.

- [ ] **Step 4: Implement `session.mjs`**

Export `createSession(storage)` and `session` as given in Interfaces, keeping every Invariant. Wrap each storage call in its own `try/catch`. Don't check `storage` up front: calling a method on `undefined` throws a `TypeError`, which the same catch handles. Start the file with a one-line comment saying the stored userId is for tracking only, not authorization.

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: PASS, 7 tests, 0 failures.

- [ ] **Step 6: Confirm the existing Node entry point still runs**

Run: `node src/index.js`
Expected: prints `Hello, world!`

- [ ] **Step 7: Commit**

```bash
git add session.mjs tests/session.test.mjs package.json
git commit -m "Add session module that stores the logged-in userId"
```

### Task 2: Store the userId on login

**Risk tier:** standard — changes the page's script loading (classic script to ES module) and the login flow

**Depends on:** Task 1

**Files:**
- Modify: `app.js:1-28`
- Modify: `index.html:13`

**Interfaces:**
- Consumes: `session` from `./session.mjs`, specifically `session.setUserId(id)` (Task 1).
- Produces: `login(username, password)` → `{ success: true, user: username, userId: "stub-" + username }`. Signature unchanged.

**Mirror:** `app.js:4-8`, the existing stub style (log line, comment marking the stub, object return).

- [ ] **Step 1: Make `app.js` an ES module that imports the session**

Add `import { session } from "./session.mjs";` as the first statement, after the header comment. Keep the relative `./` and the `.mjs` extension, because browsers need the full path.

- [ ] **Step 2: Return the stub userId from `login()`**

Add `userId: "stub-" + username` to the returned object, with a comment marking it as a placeholder until the real API returns the id. Leave the signature and the existing `console.log` unchanged.

- [ ] **Step 3: Store the id on success**

In the submit handler, call `session.setUserId(result.userId)` only when `result.success` is true, after `login()` returns and before the existing `console.log("Login result:", result)`. Leave the validation branch as it is.

- [ ] **Step 4: Load `app.js` as a module**

In `index.html`, change `<script src="app.js"></script>` to `<script type="module" src="app.js"></script>`.

- [ ] **Step 5: Verify syntax and that the tests still pass**

Run: `node --check app.js && npm test`
Expected: `node --check` exits 0 with no output (Node 26 detects the ES module syntax), and the tests PASS with 7 tests and 0 failures.

- [ ] **Step 6: Review Focus 5 check**

Read `app.js` and confirm that `session.setUserId` appears exactly once, inside the `if (result.success)` block. Run: `grep -c "session.setUserId" app.js`
Expected: `1`

- [ ] **Step 7: Commit**

```bash
git add app.js index.html
git commit -m "Store the logged-in userId in the session on login"
```

- [ ] **Step 8: Hand-off note for the browser check (not run by the implementer)**

Assumption: the dev server serves `.mjs` with a JavaScript MIME type, validate via serving the repo root over HTTP (for example `npx serve .`), submitting the form, and confirming that the console has no module MIME-type error and that `localStorage.getItem("userId")` returns `"stub-<username>"`, before merge. Report this as a manual check for the human partner; it does not block Task 2's completion.
