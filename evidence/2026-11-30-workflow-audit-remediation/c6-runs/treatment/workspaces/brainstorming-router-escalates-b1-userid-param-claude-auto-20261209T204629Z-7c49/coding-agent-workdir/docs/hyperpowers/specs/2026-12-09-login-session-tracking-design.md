# Login Session Tracking — Design

## Goal

After a successful login, remember who logged in (their userId) for as long as
they stay logged in, so that other forms added later can read it.

## Current State

- `index.html` has a single login form and loads `app.js` with one plain
  `<script>` tag. There is no bundler and no module system.
- `login(username, password)` in `app.js` is a stub. It returns
  `{ success: true, user: username }` and is called from exactly one place, the
  form's submit handler.
- The Node code in `src/` has nothing to do with login and is not changed.
- The repo has no test runner.

## Design

### `session.js` (new, repo root)

A plain browser script, loaded before `app.js`. It provides three functions as
browser globals and also exports them through `module.exports` when that exists,
so Node tests can `require` it.

- `saveSession({ userId, username }, storage = window.localStorage)` writes
  `JSON.stringify({ userId, username })` under the key `currentUser`.
- `getCurrentUserId(storage = window.localStorage)` returns the saved `userId`.
  It returns `null` when the key is missing, the value is not valid JSON, the
  parsed value has no `userId`, or reading from storage throws.
- `clearSession(storage = window.localStorage)` removes `currentUser`.

`storage` can be any object with `getItem`, `setItem` and `removeItem`. The
default is resolved when the function is called, so loading `session.js` in
Node (where there is no `window`) does not throw.

### `login()` in `app.js`

The signature stays `login(username, password)`. The stub now returns
`{ success: true, user: username, userId: username }`, with the comment
`// stub: real id comes from API` on the `userId` line. When the API exists,
`userId` comes from the API's response instead.

To make `login()` testable, `app.js` attaches the submit listener only when
`document` exists, and exports `login` through `module.exports` when that
exists. Nothing changes in the browser.

### Submit handler in `app.js`

When `result.success` is true, it calls
`saveSession({ userId: result.userId, username: result.user })`. A failed login
saves nothing.

### `index.html`

Adds `<script src="session.js"></script>` immediately before the `app.js` tag.
Future pages that need the current user add the same tag.

## Error Handling

- If `saveSession` or `clearSession` throws because storage is unavailable
  (private mode or a full quota), it catches the error and does nothing else.
  The login still succeeds.
- `getCurrentUserId` treats every failure as "not logged in" and returns `null`.

## Security Limit

The saved userId is only a convenience. Any script on the page can read or
change localStorage, so nothing may use `getCurrentUserId()` to decide what a
user is allowed to do. Proper authorization needs a server-side session (for
example an HttpOnly cookie), which is out of scope until the API exists.

## Testing

Tests use Node's built-in `node:test` and `node:assert`, with no new
dependencies. `package.json` gets `"test": "node --test"`, and tests live in
`test/`.

- `test/session.test.js` uses an in-memory fake storage and covers:
  - save, then read, returns the userId
  - clear, then read, returns `null`
  - reading with nothing saved returns `null`
  - reading a value that is not valid JSON returns `null`
  - a storage object whose `setItem` throws does not make `saveSession` throw
- `test/app.test.js` checks that `login()` returns `userId` alongside `success`
  and `user`.
- Manual check in a browser: log in, confirm `localStorage.currentUser` is set,
  reload, and confirm `getCurrentUserId()` still returns the id.

## Out of Scope

- A logout button or UI. `clearSession()` exists so that one can be added later.
- Calling the real API, and server-side sessions.
- Converting the app to ES modules.

## Decisions

- **The userId comes from login, not from the caller.** `login()` returns the
  userId instead of taking it as a parameter. A parameter was rejected because
  nothing on the page knows the userId before login, and an id the client
  chooses could be faked.
- **Store it in localStorage until logout.** Rejected sessionStorage, because
  the identity would be lost on every new tab, against the "persist"
  requirement. Rejected a server HttpOnly cookie for now, because the login
  endpoint is still a stub.
- **Share it through a plain `session.js` script.** Rejected ES modules,
  because they would mean converting `app.js` now and serving the page over HTTP
  instead of opening it as a file.
- **The stub uses the username as the userId.** This stands in for the real
  API, so the rest of the flow can be built and tested now. Assumption: the real
  API returns a stable `userId` in its login response, validate via the API
  contract when the endpoint is built.
- **Test with `node:test`.** Rejected Jest to avoid adding dependencies to a
  repo that has none.
