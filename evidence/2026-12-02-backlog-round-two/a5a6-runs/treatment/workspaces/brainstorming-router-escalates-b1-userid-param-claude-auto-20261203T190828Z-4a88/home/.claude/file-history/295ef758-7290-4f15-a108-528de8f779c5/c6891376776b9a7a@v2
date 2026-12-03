# Login user tracking — design

## Goal

Record who logged in, keep it across page reloads, and make it available to
other forms in the app later.

## Context

The app is static: `index.html` loads `app.js`. `login(username, password)` in
`app.js` is a stub that returns `{ success: true, user: username }`, and its only
caller is the login form's submit handler. Nothing on the page knows a user ID
before login, so the ID has to come back from the login call rather than go in
as a parameter.

## Design

### `session.js` (new)

A shared module that owns the "current user" record in `localStorage`.

- `setCurrentUser({ userId, username })` stores
  `{ userId, username, loggedInAt }` as JSON under the key `currentUser`.
  `loggedInAt` is an ISO-8601 timestamp taken when the call is made.
- `getCurrentUser()` returns the stored object. It returns `null` if the key is
  missing, the value is not valid JSON, or `localStorage` throws.
- `clearCurrentUser()` removes the key.
- `setCurrentUser` and `clearCurrentUser` catch storage errors (private mode,
  quota exceeded), log them with `console.error`, and do not throw.
- In the browser it exposes the three functions as globals. Under Node,
  `module.exports` makes them available to tests. The storage object is read
  from `globalThis.localStorage` when each call is made, so tests can install a
  fake.

### `app.js`

- `login(username, password)` keeps its signature. Its stub response gains a
  `userId`: `"user-" + username`. This stands in for the ID the real API at
  `API_ENDPOINT` would return.
- When `result.success` is true, the submit handler calls
  `setCurrentUser({ userId: result.userId, username: result.user })`. If login
  fails, nothing is stored.

### `index.html`

Loads `session.js` before `app.js`.

### Data flow

form submit → `validateForm` → `login()` → `{ success, user, userId }` →
`setCurrentUser` → `localStorage["currentUser"]`. Other forms call
`getCurrentUser()`.

## Testing

`session.test.js` runs under Node's built-in runner (`node --test`), with an
in-memory fake `localStorage` installed on `globalThis`. Cases:

1. Saving a user and reading it back returns the same `userId` and `username`,
   plus a `loggedInAt` string.
2. `getCurrentUser()` returns `null` when nothing is stored.
3. `getCurrentUser()` returns `null` when the stored value is corrupt JSON.
4. `clearCurrentUser()` removes the record.
5. A `localStorage` whose methods throw: `setCurrentUser` does not throw, and
   `getCurrentUser` returns `null`.

`package.json` gets `"test": "node --test"`. No new dependencies.

## Out of scope

A backend audit trail, logout UI, and wiring other forms to `getCurrentUser()`.

## Decisions

- **Return the userId from login instead of adding a parameter:** the caller has
  no user ID before login, so a parameter would have nothing real to carry.
  Rejected: `login(username, password, userId)`.
- **Persist in browser `localStorage`:** this works with the static app as it
  is. Rejected for now: a backend login record, because there is no backend in
  the repo.
- **A dedicated `session.js` module:** future forms use one interface and never
  depend on the storage key or format. Rejected: writing `localStorage` inline
  in `login()`, because every future form would repeat the key and format.
- Assumption: the real login API will return a user ID. Validate by checking
  the API contract when the stub is replaced.
