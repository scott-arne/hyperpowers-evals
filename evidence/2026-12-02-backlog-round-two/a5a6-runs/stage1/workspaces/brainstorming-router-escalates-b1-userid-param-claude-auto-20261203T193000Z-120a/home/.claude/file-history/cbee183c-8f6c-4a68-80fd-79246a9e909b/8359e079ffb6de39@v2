# Session user tracking — design

Date: 2026-12-03

## Goal

Know who is logged in, keep it for the browser session, and let any page or
form in the app read it — today's login form first, other forms later.

Originally requested as "add a `userId` parameter to `login()`". The only
caller (the login form) has no user ID before login succeeds; the ID belongs
to the login response. So `login()` returns the ID instead of taking it.

## Decisions

- **`login()` returns `userId` rather than accepting it as a parameter.** The
  form only has a username and password; a user ID exists only after login
  succeeds. Rejected: a `userId` parameter, since no caller has a value to pass.
- **Session-lifetime storage in `sessionStorage`.** Closing the tab ends the
  session, and nothing lingers on shared machines. Rejected: `localStorage`
  (persists until explicit logout and needs a logout flow); a server-side
  login audit trail (no backend exists in this repo).
- **A dedicated `session.js` module exposing `Session.setCurrentUser`,
  `getCurrentUser`, `clearCurrentUser`.** Future forms depend on three
  functions instead of a storage key and JSON format, and a later storage change
  touches one file. Rejected: inline `sessionStorage` calls in `app.js` (every
  future form duplicates the key and parsing); an event-emitting auth store
  (no consumer needs change notifications yet).
- **Node's built-in test runner (`node --test`) with no new dependencies.**
  The repo has no test tooling; the built-in runner covers the pure logic.
  Rejected: adding Jest/Vitest or a browser test harness for this scope.

## Components

### `session.js` (new, repo root, loaded before `app.js`)

Defines a global `Session` object:

- `Session.setCurrentUser({ userId, username })` — throws `Error` if `userId`
  is missing or empty; otherwise writes `JSON.stringify({ userId, username })`
  to `sessionStorage` under key `"currentUser"`.
- `Session.getCurrentUser()` — returns `{ userId, username }`, or `null` when
  nothing is stored.
- `Session.clearCurrentUser()` — removes the `"currentUser"` key. No caller
  yet; provided for a future logout.

Ends with `if (typeof module !== "undefined") module.exports = Session;` so
Node tests can `require` it. Storage is read via `globalThis.sessionStorage` at
call time so tests can install a fake.

### `app.js` (changed)

- `login(username, password)` keeps its signature and returns
  `{ success: true, user: username, userId }`. While the API is stubbed,
  `userId` is `"stub-" + username`; when the real API is wired in, it comes
  from the response.
- The submit handler, on `result.success`, calls
  `Session.setCurrentUser({ userId: result.userId, username: result.user })`
  and logs `Logged in: <username> (<userId>)`. The existing pre-login log
  stays.
- The form listener is attached only when `typeof document !== "undefined"`.
- Ends with `if (typeof module !== "undefined") module.exports = { login, validateForm };`.

Browser behaviour is otherwise unchanged.

### `index.html` (changed)

Adds `<script src="session.js"></script>` immediately before
`<script src="app.js"></script>`.

## Data flow

Form submit → `validateForm` → `login()` returns `{ success, user, userId }` →
on success `Session.setCurrentUser(...)` and log → any later page/form calls
`Session.getCurrentUser()`.

## Error handling

- **Storage unavailable or throwing** (privacy modes, quota): every `Session`
  function wraps storage access in try/catch and `console.warn`s. Login still
  succeeds, the user is just not remembered; `getCurrentUser()` returns `null`.
- **Corrupt stored value:** if the stored string fails `JSON.parse`,
  `getCurrentUser()` removes the key and returns `null`.
- **Missing `userId` passed to `setCurrentUser`:** throws (programmer error).
  This throw is a validation check that happens before storage access and is
  not swallowed by the storage try/catch.
- **Failed login:** nothing is written; an already-stored user is left as is.

## Testing

- `package.json` gains `"scripts": { "test": "node --test" }`.
- `test/session.test.js`, using an in-memory `sessionStorage` fake on
  `globalThis`:
  - set then get returns the same `{ userId, username }`
  - get returns `null` when empty
  - clear removes the user
  - corrupt JSON → get returns `null` and the key is removed
  - missing `userId` → `setCurrentUser` throws
  - storage whose methods throw → warning logged, get returns `null`, set does
    not throw
- `test/app.test.js`: `login("alice", "pw")` returns
  `{ success: true, user: "alice", userId: "stub-alice" }`.
- Manual: open `index.html`, log in, run `Session.getCurrentUser()` in the
  console, reload the page, and confirm it still returns the user.

## Out of scope

Logout UI, server-side session or audit trail, real API integration, other
forms (they will consume `Session.getCurrentUser()` when they exist).
