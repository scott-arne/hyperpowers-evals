# Login Tracking Design

Date: 2026-12-03
Status: Approved design, awaiting spec review

## Goal

Record who logged in each time a login succeeds, so past logins can be reviewed.

The original request was "add a userId parameter to the login function". That was replaced with the design below because, at login time, the caller (the form submit handler) knows only the username and password. A userId comes back from the login response, not from the caller.

## Current state

- `app.js` is a plain browser script loaded by `index.html`. `login(username, password)` is a stub that returns `{ success: true, user: username }`. Its only caller is the `login-form` submit handler.
- `src/` holds CommonJS modules (`require` / `module.exports`) run by Node.
- Nothing records logins today. The repo has no test runner and no dependencies.

## Decisions

- **userId comes from the login response, not a parameter.** `login(username, password)` keeps its signature, and its result gains a `userId` field. Rejected: `login(username, password, userId)`, because the caller has no userId to pass, and the server's response is the trusted source of identity.
- **Logins are recorded by a dedicated client-side tracker module.** New `src/loginTracker.js` is the only code that knows where login events are stored. Rejected: posting to a tracking endpoint (no real backend exists, only the placeholder `https://api.example.com/login`), and leaving tracking to the server (that server is not in this repo).
- **Events are stored in localStorage and also logged to the console.** Rejected: console only, because nothing survives a page reload and past logins could not be reviewed.
- **A tracking failure never blocks or fails a login.** If storage is unavailable or throws, the tracker falls back to console-only and swallows the error.
- **Tests use Node's built-in runner (`node --test`).** Rejected: adding Jest or similar, because the repo has no dependencies and the built-in runner covers what is needed.

## Design

### 1. login() response

`login(username, password)` returns:

```js
{ success: true, user: username, userId: "<id>" }
```

While `login()` is a stub, `userId` is a fixed fake value (`"stub-user-id"`), so the response has the same shape a real `/login` response would. When a real backend is wired in, `userId` comes from its response body, and nothing downstream changes.

### 2. src/loginTracker.js

Public interface, one function:

```js
recordLogin({ userId, username, timestamp })
```

- `timestamp` is an ISO 8601 string. If omitted, the tracker uses `new Date().toISOString()`.
- Behavior:
  1. Builds the event `{ userId, username, timestamp }`.
  2. Logs it to the console (`console.log("Login recorded:", event)`).
  3. Reads the JSON array stored under the `localStorage` key `loginEvents` (treated as `[]` if missing or not valid JSON), appends the event, and writes the array back.
- Failure handling: if `localStorage` is undefined, or any read, parse, or write throws (private browsing, quota exceeded), the event is still logged to the console, the error is logged with `console.warn`, and `recordLogin` returns normally. It never throws.
- Return value: `true` if the event was persisted to storage, `false` if it fell back to console-only. Used by tests; callers may ignore it.
- Storage is injectable for testing: the module exports `createLoginTracker(storage)`, which returns `{ recordLogin }` bound to the given storage object. The default `recordLogin` uses `globalThis.localStorage`, resolved at call time.
- Loading: the file must work both as a plain browser script and as a CommonJS module. It assigns `window.loginTracker = { recordLogin, createLoginTracker }` when `window` exists, and sets `module.exports = { recordLogin, createLoginTracker }` when `module` exists.

### 3. Wiring

- `index.html` adds `<script src="src/loginTracker.js"></script>` before `<script src="app.js"></script>`.
- The "login, then record on success" step is pulled out of the submit handler into a function in `app.js`:

  ```js
  function handleLogin(username, password, tracker, loginFn = login) {
    const result = loginFn(username, password);
    if (result.success) {
      tracker.recordLogin({ userId: result.userId, username: result.user });
    }
    return result;
  }
  ```

  The submit handler calls `handleLogin(username, password, window.loginTracker)` after validation passes. Failed logins are not recorded.
- To make `handleLogin` testable in Node, `app.js` only attaches the DOM listener when `document` exists, and exports `{ login, validateForm, handleLogin }` via `module.exports` when `module` exists.

### 4. Testing

Add `"scripts": { "test": "node --test" }` to `package.json`. Tests go in `test/`.

`test/loginTracker.test.js`, using an in-memory fake storage object:
- A recorded event contains the given `userId`, `username`, and `timestamp`.
- A missing `timestamp` defaults to a valid ISO 8601 string.
- Two calls append two events; existing events are kept.
- Corrupt JSON under `loginEvents` is replaced with a fresh array containing the new event.
- A storage whose `setItem` throws: `recordLogin` does not throw, returns `false`, and the event is still logged to the console.
- No storage at all (undefined): same as above.

`test/app.test.js`:
- `login()` returns a `userId`.
- `handleLogin` calls `tracker.recordLogin` once with the result's `userId` and `username` on success.
- `handleLogin` does not call the tracker when the injected `loginFn` returns `success: false`.

## Out of scope

- Sending events to a server, analytics, or any network call.
- A UI for viewing recorded logins. Events are inspectable in browser devtools under `localStorage.loginEvents`.
- Recording failed login attempts.
- Limiting or pruning the stored event list. Assumption: login volume per browser is small enough that unbounded growth in localStorage is acceptable, validate via checking the stored list size after real use before adding pruning.
