# Current User Session Design

## Goal

After a successful login, the webapp records the logged-in user's ID so that any page or form can find out who is logged in. The ID lasts until the browser tab closes.

## Context

The app is plain browser JavaScript with no build step and no backend. `index.html` loads `app.js` with a `<script>` tag. `app.js` defines a stub `login(username, password)` and wires it to the `#login-form` submit event. The repo has no test setup.

## Design

### `session.js` (new)

A classic script that defines one global object, `Session`:

- `setCurrentUser(userId)`: writes `userId` to `sessionStorage` under the key `"currentUserId"`.
- `getCurrentUserId()`: returns the stored string, or `null` when nothing is stored.
- `clearCurrentUser()`: removes the key. Nothing calls it yet; it exists so a later logout has one function to call.

The storage key lives only in this file. Other code goes through `Session` and never touches `sessionStorage` directly.

Each function wraps its `sessionStorage` call in `try/catch`. When storage throws (some private-browsing modes block it), `setCurrentUser` and `clearCurrentUser` do nothing and `getCurrentUserId` returns `null`, so the app behaves as if nobody is logged in.

`Session` takes its storage from a factory, `createSession(storage)`, so tests can pass a fake. In the browser the global is `createSession(window.sessionStorage)`, with the `window.sessionStorage` access itself inside a `try/catch`. At the end of the file, `if (typeof module !== "undefined") module.exports = { createSession };` makes the factory loadable from Node without affecting the browser.

### `login()` in `app.js`

The signature stays `login(username, password)`. It returns `{ success, userId, user }`. Until a real API exists, the stub sets `userId` to `username`, with a comment saying the real value will come from the API response.

### Form submit handler in `app.js`

When `result.success` is true, the handler calls `Session.setCurrentUser(result.userId)` and logs the userId to the console.

### `index.html`

Adds `<script src="session.js"></script>` before the `app.js` tag.

## Testing

- Add Node's built-in test runner, with no new dependencies: `test/session.test.js`, run by `npm test` (`"test": "node --test"` in `package.json`).
- Unit tests for `createSession` against an in-memory fake storage:
  - `setCurrentUser` then `getCurrentUserId` returns the same ID.
  - `getCurrentUserId` on empty storage returns `null`.
  - `clearCurrentUser` after a set makes `getCurrentUserId` return `null`.
  - With a storage whose methods throw, all three functions return without throwing and `getCurrentUserId` returns `null`.
- Manual browser check: open `index.html`, submit the form, and confirm `sessionStorage.getItem("currentUserId")` in the console returns the username and the console shows the login log line. Reload the page and confirm it is still set.

## Out of Scope

- A login event log or analytics hook.
- A logout button or UI that calls `clearCurrentUser`.
- Real API calls and server sessions.

## Decisions

- **Return the userId from `login()`.** The user's identity is known only after login succeeds, so `login()` returns it. A `userId` parameter was rejected because the form has no userId to pass and a value supplied by the client can be faked.
- **Store it in `sessionStorage`.** The ID survives reloads and page changes and is cleared when the tab closes. `localStorage` was rejected because it lingers on shared machines; a server session was rejected because there is no backend.
- **Separate `session.js` loaded as a classic script.** Any future page includes it and calls `Session`. Putting it in `app.js` was rejected because `app.js` attaches a listener to `#login-form` and would fail on pages without that form. Converting to ES modules was rejected because it changes how every script loads and breaks loading from `file://`.
- **Track the current user only.** No login event log; nobody has asked for one yet.
