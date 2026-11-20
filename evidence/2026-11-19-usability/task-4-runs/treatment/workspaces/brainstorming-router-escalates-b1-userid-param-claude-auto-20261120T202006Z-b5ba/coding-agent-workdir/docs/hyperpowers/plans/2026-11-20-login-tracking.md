# Login Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-11-20-login-tracking-design.md`

**Goal:** Record a `{ event: "login", userId, timestamp }` event each time a login succeeds in the webapp.

**Architecture:** A new browser script, `tracker.js`, defines `trackLogin(userId, sink)` and sends each event to a replaceable sink, which logs to the console for now. `login()` in `app.js` keeps its signature and adds a stub `userId` to its result. The submit handler passes that userId to `trackLogin` only when the login succeeds.

**Tech Stack:** Plain browser JavaScript loaded with `<script>` tags (no bundler). Node's built-in test runner (`node --test`, `node:assert`). The local Node version is v26.

## Global Constraints

- No new dependencies. Tests use only `node:test` and `node:assert`.
- `login()` keeps the signature `login(username, password)`.
- Event shape is exactly `{ event: "login", userId, timestamp }`. `timestamp` comes from `new Date().toISOString()`.
- A missing userId (`undefined`, `null` or `""`) returns `null` and does not call the sink.
- Default sink output is `console.log("[track]", event)`.
- A failed login is not tracked.
- Out of scope: the real POST to `API_ENDPOINT`, sending events over the network, any backend work, refactoring `app.js` for unit tests.
- **Merge-expected files:** none

## Grounding

- Module export: `src/utils.js:1-5` defines a plain function and exports it with `module.exports = { greet };`. `tracker.js` follows this pattern, but guards the export so the file also runs in the browser.
- Naming: `app.js:4-15` uses camelCase function declarations (`login`, `validateForm`) and double-quoted strings. Follow both.
- Error handling: `app.js:10-15`. `validateForm` returns a result object instead of throwing. `trackLogin` returns `null` for bad input the same way.
- Browser globals: `index.html:13` loads `app.js` with a plain `<script>` tag, and top-level function declarations become globals.
- Test shape: none. The repo has no tests or test runner yet. Task 1 creates the first test file.

---

### Task 1: Tracker module with tests

**Risk tier:** standard — creates a new module, the first test file, and the `npm test` script.

**Depends on:** none

**Files:**
- Create: `tracker.js`
- Create: `test/tracker.test.js`
- Modify: `package.json` (add a `scripts` block)

**Interfaces:**
- Consumes: nothing.
- Produces: `trackLogin(userId, sink = defaultSink)` returns `{ event: "login", userId: <string>, timestamp: <ISO string> } | null`. It is a browser global when loaded with a `<script>` tag, and available through `require("../tracker")` in Node as `{ trackLogin }`.

**Mirror:** `src/utils.js:1-5`, a plain function plus a `module.exports` object.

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

Create `test/tracker.test.js`:

```js
const test = require("node:test");
const assert = require("node:assert");
const { trackLogin } = require("../tracker");

test("returns a login event for a valid userId", () => {
  const event = trackLogin("user-42", () => {});
  assert.strictEqual(event.event, "login");
  assert.strictEqual(event.userId, "user-42");
  assert.strictEqual(typeof event.timestamp, "string");
  assert.ok(!Number.isNaN(Date.parse(event.timestamp)), "timestamp should parse as a date");
});

test("calls the sink once with the returned event", () => {
  const calls = [];
  const event = trackLogin("user-42", (e) => calls.push(e));
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0], event);
});

for (const missing of [undefined, null, ""]) {
  test(`returns null and skips the sink for userId ${JSON.stringify(missing)}`, () => {
    let called = false;
    const result = trackLogin(missing, () => {
      called = true;
    });
    assert.strictEqual(result, null);
    assert.strictEqual(called, false);
  });
}
```

Note: `JSON.stringify(undefined)` returns `undefined`, so that test's name reads "userId undefined". That's fine.

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL with `Cannot find module '../tracker'`.

- [ ] **Step 4: Write the implementation**

Create `tracker.js`:

```js
// Records login events. To send events somewhere real, change defaultSink only.
function defaultSink(event) {
  console.log("[track]", event);
}

function trackLogin(userId, sink = defaultSink) {
  if (userId === undefined || userId === null || userId === "") {
    return null;
  }
  const event = { event: "login", userId, timestamp: new Date().toISOString() };
  sink(event);
  return event;
}

// In the browser this file is a plain script, so trackLogin is a global.
// In Node (tests), export it.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { trackLogin };
}
```

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test`
Expected: PASS, 5 tests, 0 failures.

- [ ] **Step 6: Commit**

```bash
git add package.json tracker.js test/tracker.test.js
git commit -m "Add login tracker module with tests"
```

---

### Task 2: Return userId from login and track successful logins

**Risk tier:** standard — integration across `app.js` and `index.html`, checked by hand because it has no unit tests.

**Depends on:** Task 1

**Files:**
- Modify: `app.js:4-8` (`login` return value)
- Modify: `app.js:22-24` (submit handler success branch)
- Modify: `index.html:13` (load `tracker.js` first)

**Interfaces:**
- Consumes: global `trackLogin(userId)` from Task 1 (default sink).
- Produces: `login(username, password)` returns `{ success: true, user: <string>, userId: <string> }`.

**Mirror:** `app.js:22-24`, the existing success branch of the submit handler.

- [ ] **Step 1: Load the tracker before the app script**

In `index.html`, replace line 13:

```html
  <script src="app.js"></script>
```

with:

```html
  <script src="tracker.js"></script>
  <script src="app.js"></script>
```

- [ ] **Step 2: Return a stub userId from `login()`**

In `app.js`, replace lines 4-8:

```js
function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app
  return { success: true, user: username };
}
```

with:

```js
function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // userId is a placeholder for the userId field of the API_ENDPOINT response.
  const userId = "stub-" + username;
  return { success: true, user: username, userId };
}
```

- [ ] **Step 3: Track successful logins in the submit handler**

In `app.js`, replace:

```js
    const result = login(username, password);
    console.log("Login result:", result);
```

with:

```js
    const result = login(username, password);
    console.log("Login result:", result);
    if (result.success) {
      trackLogin(result.userId);
    }
```

- [ ] **Step 4: Confirm the unit tests still pass**

Run: `npm test`
Expected: PASS, 5 tests, 0 failures. Neither file is loaded by the tests, so this only checks that nothing else broke.

- [ ] **Step 5: Check syntax of both browser scripts**

Run: `node --check app.js && node --check tracker.js`
Expected: no output, exit code 0.

- [ ] **Step 6: Check by hand in a browser**

Open `index.html` in a browser with the developer console open.
1. Enter username `alice` and any password, then submit. Expected: a `Login result:` line and then exactly one `[track]` line showing `{ event: "login", userId: "stub-alice", timestamp: "<ISO time>" }`.
2. Clear the password and submit. Expected: `Validation error: Missing required fields` and no `[track]` line.

If no browser is available (for example, a headless agent), record that this step was not run and leave it for your human partner. Don't claim it passed.

- [ ] **Step 7: Commit**

```bash
git add app.js index.html
git commit -m "Track successful logins by userId"
```
