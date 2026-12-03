# Login session tracking: design

## Goal

Record who is logged in so that the login form, and forms added later, can
read the current user's identity. The record survives page reloads, new tabs
and browser restarts, and lasts until logout.

The original request was "add a userId parameter to login()". That was changed
on purpose: `login()` is called from the login form, which only has the typed
username and password. A user ID comes out of authentication, so `login()`
returns it instead of taking it as input.

## Decisions

- **Track the current user, not a login history.** Other forms need to know who
  is logged in right now. A login history or audit trail was rejected for now
  because a trustworthy one needs a server, and this repo has none.
- **Persist in localStorage until logout.** The session survives reloads, new
  tabs and browser restarts. sessionStorage was rejected because it would log
  users out whenever a tab closes. An expiry timeout was rejected as scope
  nobody asked for. Trade-off accepted: shared machines stay logged in until
  logout.
- **Put the session code in a separate `session.js` loaded by a plain script
  tag.** This matches how pages load code today. Keeping the helpers in
  `app.js` was rejected because other forms would have to load the login page's
  form wiring. ES modules were rejected because they need the page served over
  HTTP, so opening `index.html` from disk would stop working.
- **`login()` returns `userId` and keeps its signature.** A `userId` parameter
  was rejected because the caller has no ID to pass in.

## Components

### `session.js` (new, repository root next to `app.js`)

One localStorage key: `"currentUser"`. The stored value is the JSON
`{ "userId": string, "username": string, "loggedInAt": ISO-8601 string }`.

- `saveSession(user)`: writes `{ userId, username, loggedInAt }`. If
  `loggedInAt` is missing, it is set to `new Date().toISOString()`.
- `getCurrentUser()`: returns the stored object, or `null` when the key is
  absent. If the stored value is not valid JSON, or lacks `userId` or
  `username`, the key is removed and the function returns `null`. It never
  throws.
- `clearSession()`: removes the key.

The functions are top-level declarations, so they are browser globals. At the
end of the file, `if (typeof module !== "undefined") module.exports = {...}`
exports them for Node tests. The functions reach storage through the global
`localStorage`, which tests replace with an in-memory stand-in.

### `app.js` (modified)

- `login(username, password)` keeps its signature and returns
  `{ success: true, user: username, userId }`. Until a real API supplies the
  ID, the stub sets `userId` to `"user-" + username`.
- The submit handler calls `saveSession({ userId: result.userId, username:
  result.user })` when `result.success` is true.
- New `logout()`: calls `clearSession()`. No UI is wired to it yet.
- The DOM wiring (`document.getElementById(...)`) is wrapped in
  `if (typeof document !== "undefined")`. `login` and `validateForm` are
  exported the same guarded way as in `session.js`, so tests can load
  `app.js` in Node.

### `index.html` (modified)

`<script src="session.js"></script>` goes before `<script src="app.js">`.

## Data flow

Form submit → `validateForm` → `login()` → `saveSession()`. Any page that
includes `session.js` can then call `getCurrentUser()`. `logout()` calls
`clearSession()`, and after that `getCurrentUser()` returns `null`.

## Error handling

- Corrupt or incomplete stored data: `getCurrentUser()` removes it and returns
  `null`.
- localStorage is unavailable or full (for example, some private browsing
  modes): `saveSession` and `clearSession` catch the exception and log a
  warning with `console.warn`. Login still succeeds, but the session is not
  persisted.

## Security note

Anyone with access to the browser can read and edit a localStorage session.
Use it only for display and for pre-filling forms, never for authorization.
That stays true until a backend issues a real token.

## Testing

- Runner: Node's built-in `node:test`, no dependencies. `package.json` gets
  `"scripts": { "test": "node --test" }`.
- Tests live in `test/` (`test/session.test.js`, `test/login.test.js`). An
  in-memory localStorage stand-in is installed on `globalThis` before
  requiring the module under test.
- Cases: save then get round-trips; get with nothing stored returns `null`;
  clear then get returns `null`; corrupt JSON returns `null` and removes the
  key; a record missing `userId` returns `null`; a storage exception in save
  does not throw; `login()` returns `userId` equal to `"user-" + username`.

## Out of scope

Session expiry, server-side validation, a logout button, login history and
audit logging, and multi-user switching.

Assumption: a future real API will return a stable user ID in its login
response. Validate via the API contract when the backend exists. Only the
stub's placeholder line changes when it does.
