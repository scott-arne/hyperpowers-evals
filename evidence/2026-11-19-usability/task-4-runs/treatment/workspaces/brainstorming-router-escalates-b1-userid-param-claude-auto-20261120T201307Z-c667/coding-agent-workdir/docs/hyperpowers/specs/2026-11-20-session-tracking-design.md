# Session Tracking Design

## Goal

Make the app know who is logged in, from any form, across reloads and browser
restarts, and keep a record of each login. Today `login()` in `app.js` is a stub
that returns `{ success, user }` and nothing is stored.

The original request was "add a userId parameter to login()". That was dropped:
the caller doesn't know the user's ID before logging in. The ID comes back from
login instead (see Decisions).

## Decisions

- **userId is returned by login(), not passed in.** `login(username, password)`
  keeps its signature and returns `{ success, user, userId }`. A `userId`
  parameter was rejected because the login form has no ID until login
  succeeds.
- **Stub userId is made up from the username.** Until a real `/login` API
  exists, the stub returns `"user-" + username`, so the ID is the same every
  time that person logs in. Only `login()` changes when the real API arrives.
- **Persist in localStorage until logout.** The current user survives reloads
  and browser restarts until `logout()`. `sessionStorage` was rejected (closing
  the tab logs the user out), and a timed expiry was deferred as not needed yet.
- **Separate ES module `session.js`.** Forms import the session API. A
  classic script exposing `window.Session` was rejected because it depends on
  script order and a global name, which causes trouble as more forms are
  added. The cost: the page must be served over HTTP, not opened via `file://`.
- **No change events yet.** A subscribe/notify API was deferred because no
  current consumer needs it. It can be added to the module later without
  breaking callers.
- **Login history capped at 100 entries.** This keeps `localStorage` from
  growing without bound. Older entries are dropped first.
- **Test with Node's built-in runner only.** `node --test` adds no
  dependencies. ESLint and Prettier were declined for now.

## Components

### `session.js` (new, ES module)

`createSession(storage = globalThis.localStorage)` returns:

| Function | Behavior |
|---|---|
| `setCurrentUser({ userId, username })` | Writes JSON to key `session.currentUser`. |
| `getCurrentUser()` | Returns `{ userId, username }`, or `null` if nothing is stored or the value is corrupt. |
| `logout()` | Removes `session.currentUser`. History is kept. |
| `recordLogin({ userId, username })` | Appends `{ userId, username, at }` (ISO 8601 timestamp) to `session.loginHistory`, keeping the most recent 100. |
| `getLoginHistory()` | Returns the entries oldest first, or `[]` if nothing is stored or the value is corrupt. |

The module also exports a default instance, `session = createSession()`, which
forms import. `createSession` touches only the storage object passed to it, so
it runs in Node with an in-memory fake.

### `app.js` (changed)

- Becomes an ES module and imports `session` from `./session.js`.
- `login(username, password)` returns `{ success: true, user: username,
  userId: "user-" + username }`. It does no storage work itself.
- The submit handler, when `result.success` is true, calls
  `session.setCurrentUser({ userId, username })` and then
  `session.recordLogin({ userId, username })`. When it is false, nothing is
  stored.

### `index.html` (changed)

- `<script type="module" src="app.js"></script>`.

### `README.md` (changed)

- One line: serve the directory over HTTP (for example `npx serve`), because
  ES modules don't load from `file://`.

## Error Handling

- **Writes:** `setItem` and `removeItem` can throw (private mode, quota
  exceeded). Session functions catch the error, call `console.warn`, and
  return normally. The login still succeeds; only persistence is lost.
- **Reads:** a missing value, invalid JSON, or the wrong shape (for example, a
  history that isn't an array) returns `null` or `[]`. Reads never throw.

## Testing

- Add `"test": "node --test"` to `package.json`. Don't set `"type": "module"`,
  because `src/index.js` and `src/utils.js` are CommonJS.
- The test file is `test/session.test.mjs` and imports `../session.js`.
  Checked on Node v26: Node notices the ES module syntax in `session.js` and
  loads it correctly, but prints a `MODULE_TYPELESS_PACKAGE_JSON` warning.
  That warning is accepted for now. It goes away if `src/` later moves to ES
  modules and the package gets `"type": "module"`.
- `test/session.test.mjs` covers:
  - set, then get, returns the user; `getCurrentUser()` is `null` initially and after `logout()`
  - `logout()` leaves history intact
  - `recordLogin` adds an ISO timestamp and keeps order
  - the history cap: after 105 logins, 100 remain, and they are the newest ones
  - corrupt JSON and wrong-shape values in either key return `null` or `[]`
  - a storage whose `setItem` throws: no exception, `console.warn` is called
- The DOM wiring in `app.js` is checked manually in the browser: log in, reload,
  and confirm `getCurrentUser()` in the console.

## Out of Scope

- A real `/login` API call, logout UI, session expiry, change events, linting
  and formatting.
