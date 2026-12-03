# User Session (userId tracking) — Design

## Goal

Record who logged in, as a `userId` that persists until logout and that any
form in the app can read later. Today `login(username, password)` in `app.js`
is a stub that keeps nothing.

## Decisions

- **userId is a login output, not a parameter.** `login(username, password)`
  keeps its signature and returns `{ success, user, userId }`. A `userId`
  parameter was rejected because the caller (the login form) only has a
  username and password, and nothing knows the ID until login succeeds.
- **Persist in localStorage until explicit logout.** We chose this so a login
  survives reloads and browser restarts. sessionStorage was rejected because it
  forces a new login in every tab. In-memory storage was rejected because it
  wouldn't survive a page change, and other forms will need the ID.
- **Shared access through a `session.js` global (`Session`).** This fits the
  current setup: plain `<script>` tags, no build step. ES modules were rejected
  because they change how every script loads and don't work from `file://`.
  Having each form read localStorage directly was rejected because the key and
  parsing logic would be copied into every form.
- **Stub userId equals username.** The login API is still a stub, so
  `userId = username` for now.
  Assumption: the real API will return a stable user ID in the login response,
  validate via the API contract when the backend integration is built.
- **Testing with Node's built-in `node:test`.** Zero dependencies. Adding a
  third-party runner (Jest/Vitest) was rejected as unnecessary for the current
  size of the app.

## Components

### `session.js` (new)

Loaded in `index.html` before `app.js`. Defines a global `Session`, which is
the only code that touches the storage key.

| Function | Behavior |
|---|---|
| `Session.setUser(userId, username)` | Stores `JSON.stringify({ userId, username })` under the key `"webapp.session"`. |
| `Session.getUserId()` | Returns the stored `userId`, or `null`. |
| `Session.getUsername()` | Returns the stored `username`, or `null`. |
| `Session.clear()` | Removes `"webapp.session"`. |

`Session` attaches to `globalThis`. When `module` is defined (Node), it is also
exported via `module.exports` so the tests can load it. The browser behaves the
same either way.

### `app.js` (changed)

- `login(username, password)`: on success, sets `userId` (= `username` for
  now, with a comment next to `API_ENDPOINT`), calls
  `Session.setUser(userId, username)`, and returns
  `{ success: true, user: username, userId }`. On failure it does not call
  `Session`.
- `logout()` (new): calls `Session.clear()`. No UI button yet, because there
  is no logged-in screen to put it on.

### `index.html` (changed)

Adds `<script src="session.js"></script>` before `app.js`.

### Future forms

Include `session.js` and call `Session.getUserId()`.

## Error Handling

- localStorage throws (disabled, quota exceeded, some private modes):
  `setUser` and `clear` catch the error and log `console.warn`. Login still
  succeeds, but the session won't survive a reload.
- Missing or corrupt (non-JSON) stored value: the getters return `null`.
  Corrupt data is removed.
- Failed login never overwrites an existing session.

## Testing

- `package.json` gets `"scripts": { "test": "node --test" }`.
- `test/session.test.js` uses a fake localStorage on `globalThis` and covers:
  set then get; clear; empty storage returns `null`; corrupt JSON returns
  `null` and is removed; storage that throws on `setItem`/`removeItem` logs a
  warning and does not throw.
- `login()`/`logout()` are thin wrappers around `Session`. They are checked by
  hand in the browser: submit the form, reload, and confirm
  `Session.getUserId()` in the console; call `logout()` and confirm it
  returns `null`.

## Out of Scope

- Logout button or any logged-in UI.
- Real API integration, tokens, or session expiry.
- Linting/formatting setup.
