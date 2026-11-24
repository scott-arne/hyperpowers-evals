# Session Module: Track and Persist the Logged-In User

## Goal

Record who logged in, keep that identity for the browser session, and make it
available to any form in the app (today only the login form; others later).

The original request was to add a `userId` parameter to `login()`. That was
rejected because `login()` runs before anyone is authenticated, so a
caller-supplied ID can't be trusted. The ID comes from the server's
authentication response instead.

## Decisions

- **Identity comes from the authentication response, not a `login()` parameter.**
  `login(username, password)` keeps its signature and reads `userId` from the
  result of the server call. Rejected: `login(username, password, userId)`,
  because on the login form nobody can supply that value except the user, so
  it could be forged.
- **One shared `session.js` module owns identity.** It's the only code that
  knows where the current user comes from or where it's saved. Forms call
  only its exported functions. Rejected: keeping `login()` in `app.js` with
  storage access spread across forms, because every new form would repeat
  the storage and API details.
- **The server is the source of truth, with a browser cache in front of it.**
  The module caches the user in browser storage so `getCurrentUser()` is
  synchronous. `refreshCurrentUser()` confirms with the server, and the
  server's answer wins. The server side is a stub until the real API exists.
  Rejected: browser storage only (the user can edit it, so it's no real
  record); server session only (an API that doesn't exist yet would block
  everything).
- **The cache uses `sessionStorage`.** It's cleared when the tab closes.
  Rejected: `localStorage`, because the identity would linger on shared
  machines while the server side is still stubbed. Only `session.js` touches
  storage, so this is cheap to change.
- **Code loads as ES modules.** `index.html` loads `app.js` with
  `type="module"`, and forms `import` from `./session.js`. Rejected: a global
  `window.Session`, which has implicit load order, is harder to test, and
  would mean editing every form to migrate later. Consequence: pages must be
  served over HTTP (e.g. `npx serve`), not opened from disk.
- **Unit tests use Node's built-in test runner.** `node --test`, no
  dependencies. Rejected for now: ESLint/Prettier and Playwright end-to-end
  tests.
- **The repo switches to `"type": "module"`.** `package.json` gains
  `"type": "module"`, so `src/index.js` and `src/utils.js` are converted from
  `require`/`module.exports` to `import`/`export` in the same change.
  Rejected: renaming new files to `.mjs`, which would be inconsistent with
  the browser-facing `.js` files.

## Architecture

| File | Role |
|------|------|
| `session.js` (new, repo root beside `app.js`) | Owns identity: authentication call, cache, change notification |
| `app.js` | Login form code only: validation, calls `session.login()`, displays the result or error |
| `index.html` | Loads `app.js` with `<script type="module">`; adds an element for status/error messages |
| `test/session.test.js` (new) | Unit tests for `session.js` |
| `package.json` | Adds `"type": "module"` and `"scripts": { "test": "node --test" }` |
| `src/index.js`, `src/utils.js` | Converted to ES module syntax; behavior unchanged |

### `session.js` interface

```js
export async function login(username, password)  // → { userId, username, loggedInAt }; throws Error on failure
export function getCurrentUser()                  // → { userId, username, loggedInAt } | null; synchronous; never throws
export async function refreshCurrentUser()        // → user | null; checks with the server, updates the cache
export function logout()                          // clears the session; notifies listeners; safe when logged out
export function onUserChange(callback)            // callback(user | null) on login/logout; returns unsubscribe()
```

To test without a browser, the module accepts an injected storage object
(`configureSession({ storage, authenticate })`, used only by tests). It
defaults to `globalThis.sessionStorage` and the built-in `authenticate` stub.

### Stored data

A single `sessionStorage` key, `currentUser`, holding JSON:
`{ "userId": string, "username": string, "loggedInAt": ISO-8601 string }`.
The password is never stored or logged.

## Data Flow

**Login**
1. `app.js` runs `validateForm`. If that passes, it calls
   `session.login(username, password)`.
2. `login()` calls the internal `authenticate(username, password)`. The stub
   resolves `{ userId: "stub-" + username }` after a short delay. Later it
   will POST to `API_ENDPOINT` (which moves from `app.js` into `session.js`).
3. On success, `login()` writes `currentUser`, notifies `onUserChange`
   listeners, and returns the user.
4. `app.js` shows "Logged in as <username>" in the status element.

**Page load (any form):** `getCurrentUser()` returns the cached user or
`null`. Optionally, `refreshCurrentUser()` confirms with the server. While the
server is stubbed, it returns the cached value unchanged.

**Logout:** `logout()` removes `currentUser` and notifies listeners with
`null`.

## Error Handling

- **Authentication failure or network error:** `login()` throws an `Error`
  with a readable message and leaves any existing session unchanged.
  `app.js` catches it and shows the message in the status element.
- **Missing, corrupt, or incomplete cache** (bad JSON, missing `userId` or
  `username`, storage unavailable): `getCurrentUser()` returns `null`, removes
  the bad key if it can, and never throws.
- **`logout()` when nobody is logged in:** does nothing and doesn't throw.
  Listeners are not notified.
- **The server reports no session** (once the real API exists):
  `refreshCurrentUser()` clears the cache, notifies listeners with `null`,
  and returns `null`.
- **The existing `console.log("Logging in:", username)` is removed.**

## Testing

`npm test` runs `node --test`. `test/session.test.js` uses an in-memory
storage stand-in and a controllable `authenticate`, and covers:

- `login()` stores `{ userId, username, loggedInAt }` and returns it
- `login()` failure throws a readable error and leaves an existing session intact
- the password never appears in storage
- `getCurrentUser()` returns `null` and clears the key for missing, corrupt, and incomplete data
- `logout()` clears the session and notifies listeners; it's a no-op when logged out
- `onUserChange` fires on login and logout; `unsubscribe()` stops notifications

Manual check: serve the repo with `npx serve`, log in through the form,
confirm the status message and the `currentUser` entry in sessionStorage,
then reload and confirm `getCurrentUser()` still returns the user.

`node src/index.js` must still print `Hello, world!` after the ES module
conversion.

## Out of Scope

- The real server API and server-side audit logging (`authenticate()`
  stays a stub)
- Logout UI and any form other than the login form
- Linting, formatting, and browser end-to-end tooling
