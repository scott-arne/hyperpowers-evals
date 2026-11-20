# User Session Tracking Design

**Date:** 2026-11-20
**Status:** Approved in brainstorming, awaiting spec review

## Goal

Record which user logged in and make that identity available, persistently,
to any part of the webapp (other forms will need it later).

Original request: "Add a userId parameter to the login function so we can
track who logged in." The design does not add a parameter; see Decisions.

## Current State

- `index.html` loads `app.js` as a classic script. One page, one login form.
- `app.js` defines `login(username, password)` (a stub that never calls
  `API_ENDPOINT`), `validateForm`, and the form submit handler.
- `src/index.js` / `src/utils.js` are unrelated CommonJS code.
- No test runner, no `scripts` in `package.json`.

## Decisions

- **userId comes from the login API response, not a parameter.** `login()`
  keeps the signature `login(username, password)`. Rejected: adding a
  `userId` argument, because the caller has no userId before
  authenticating; the page only knows what the user typed. Also rejected:
  treating `username` as the ID, because the backend issues its own ID.
- **Persist the session in localStorage.** It survives restarts and is
  shared across tabs, which "persist across the app" requires. Rejected:
  sessionStorage (lost on tab close, not shared across tabs); a server-set
  HttpOnly cookie (most secure, but needs backend work now, and the userId
  is not a secret). Revisit if the API starts returning an auth token.
- **A dedicated `session.js` module owns storage access.** Every consumer
  goes through `setUser` / `getUser` / `clearUser`; nothing else touches
  the storage key. Moving to a different storage mechanism later then
  changes one file. Rejected: reading and writing localStorage directly
  from each form.
- **Load the webapp as native ES modules.** `index.html` uses
  `<script type="module">`, so other forms can `import` from
  `session.js` without a bundler. Rejected: a `window.session` global
  (depends on load order and globals). Consequence: the page must be
  served over HTTP; module imports do not work from `file://`.
- **Node's built-in test runner for unit tests.** `node --test`, no
  dependencies. Rejected for now: ESLint/Prettier and Playwright e2e.

## Components

### `session.js` (new)

Storage key: `app.session`. Value: JSON `{ userId, username }`.

- `setUser({ userId, username })` writes the value. If storage throws
  (unavailable or quota exceeded), it catches the error, calls
  `console.warn`, and returns `false`. Returns `true` on success.
- `getUser()` returns the parsed object, or `null` if the key is missing.
  If the JSON is corrupt or lacks a `userId`, it removes the key and
  returns `null`.
- `clearUser()` removes the key. Swallows storage errors.
- Storage is resolved through an injectable getter (default
  `globalThis.localStorage`) so tests can supply an in-memory fake.

### `app.js` (changed)

- Becomes an ES module and imports from `./session.js`.
- Exports `login` and `validateForm` for tests.
- `login(username, password)`:
  - Gets the response. For now this is a stub `requestLogin` that resolves
    to `{ userId: "user-" + username }`; the real `fetch` POST to
    `API_ENDPOINT` replaces it later without changing callers. Tests
    override it through an optional third argument,
    `login(username, password, { request })`; normal callers never pass
    it.
  - If the response has no `userId`, returns
    `{ success: false, error: "No user ID in response" }` and stores
    nothing.
  - Otherwise calls `setUser({ userId, username })` and returns
    `{ success: true, userId, username }`. A storage failure does not fail
    the login.
  - `login` becomes `async` because the real call will be a network
    request. The submit handler awaits it.
- The DOM wiring (submit listener) runs only when `document` exists, so
  Node can import the module in tests.

### `index.html` (changed)

- `<script type="module" src="app.js"></script>`.

### `package.json` (changed)

- Add `"scripts": { "test": "node --test" }`. No `"type"` field: Node 26
  detects ESM syntax in `.js` files, and adding `"type": "module"` would
  break the CommonJS files in `src/`.

## Data Flow

Form submit → `validateForm` → `await login()` → API response →
`setUser` → localStorage. Other forms call `getUser()` to learn who is
logged in.

## Testing

`test/session.test.js`, using an in-memory storage fake:
- set then get returns the same object
- get with no key returns `null`
- get with corrupt JSON returns `null` and removes the key
- `setUser` returns `false` and does not throw when storage throws
- `clearUser` removes the key

`test/login.test.js`:
- success: returns `{ success: true, userId, username }` and stores the
  user
- missing `userId` in the response: returns failure and stores nothing
- storage failure: login still returns success

## Out of Scope

A logout UI, route guards for other pages, session expiry, the real
`fetch` call to `API_ENDPOINT`, linting, and e2e tests.
