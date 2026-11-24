# Login session and userId tracking: design

## Goal

Record who logged in, so that any form in the app can find out the current
user's `userId`. The login lasts across tabs and browser restarts until the user
logs out.

## Decisions

- **The userId comes back from `login()`; it is not passed in.** `login(username, password)` keeps its signature and returns `{ success, user, userId }`. A `userId` parameter was rejected. The only caller is the login form, and before authentication there is no userId to pass. A userId supplied by the browser would also let anyone claim to be any user.
- **The login lasts until logout and is stored in `localStorage`.** `sessionStorage` was rejected because users would have to log in again in every new tab. A cookie managed by the server was rejected for now because the app has no real backend, only a stubbed endpoint.
- **Tracking means knowing who the current user is, nothing more.** Sending login events to the server and keeping a login history in the browser were both rejected. Neither was needed, and server events would need an API contract the backend has not agreed to.
- **`session.js` is a plain script that provides a global `Session`.** ES modules were rejected because every page would need `type="module"` and would have to be served over HTTP. Keeping the code inside `app.js` was rejected because other forms could not reuse it.
- **Tests use Node's built-in test runner with an in-memory stand-in for `localStorage`.** ESLint/Prettier and Playwright end-to-end tests were left out for now. The current scope does not need them, and both are easy to add later.

## Components

### `session.js` (new)

This is the only code that reads or writes the `localStorage` key `session`. It
provides these functions:

| Function | Behaviour |
|---|---|
| `Session.setCurrentUser({ userId, username })` | Saves the user as JSON under `session`. |
| `Session.getCurrentUser()` | Returns `{ userId, username }`, or `null`. |
| `Session.getUserId()` | Returns the current `userId`, or `null`. |
| `Session.clear()` | Deletes `session` (logout). |

In the browser it attaches `Session` to `window`. Under Node it also sets
`module.exports = Session`, guarded by `typeof module !== "undefined"`, so tests
can `require` it. Storage is read through `globalThis.localStorage` when each
function is called, which lets tests put a stand-in there.

Other forms use only these four functions and never touch `localStorage`
directly.

### `app.js` (changed)

- `login(username, password)` keeps its signature. The stub returns
  `{ success: true, user: username, userId }`, where `userId` is
  `"user-" + username.toLowerCase()`, so it stays the same across logins. When
  the real `API_ENDPOINT` call is added, the userId will come from its response
  and only `login()` will change.
- When login succeeds, the submit handler calls
  `Session.setCurrentUser({ userId: result.userId, username: result.user })` and
  then switches the page to the logged-in view.
- When the page loads, it checks `Session.getCurrentUser()` to decide which view
  to show.

### `index.html` (changed)

- Loads `<script src="session.js"></script>` before `app.js`.
- Adds a logged-in view, hidden by default: "Logged in as <username>" with a
  "Log out" button. Clicking the button calls `Session.clear()` and shows the
  login form again.

## Data flow

1. The user submits the form. `validateForm` runs, then `login()` returns
   `{ success, user, userId }`.
2. On success, `Session.setCurrentUser(...)` saves the user to `localStorage` and
   the page shows the logged-in view.
3. After a reload or in a new tab, the page-load code finds the user through
   `Session.getCurrentUser()` and shows the logged-in view.
4. Any other form includes `session.js` and calls `Session.getUserId()`.
5. Log out calls `Session.clear()` and the page shows the login form again.

## Error handling

All of this is handled inside `session.js`. Forms that use it do not need
try/catch.

- **Stored value is corrupt or has no `userId`:** `getCurrentUser()` deletes the
  key and returns `null`.
- **`localStorage` is unavailable or throws** (private mode, storage blocked):
  `setCurrentUser()` catches the error and calls `console.warn`. Login still
  works for that page view but is not remembered. Read functions return `null`,
  and `clear()` fails silently.
- **Login fails** (`success: false`): the session is not touched.

## Testing

- Add `"scripts": { "test": "node --test" }` to `package.json`. There are no new
  dependencies.
- `test/session.test.js` uses an in-memory stand-in for `localStorage` and
  covers:
  - setting and then getting the user and userId
  - `null` when no session exists
  - `clear()` removing the session
  - corrupt JSON and a missing `userId`: both return `null` and remove the key
  - storage that throws on read and write: no exception escapes, and reads
    return `null`
- `app.js` touches the DOM as soon as it loads, so it is checked by hand in a
  browser: log in, reload, open a new tab, log out, reload.

## Out of scope

- A real API call to `API_ENDPOINT`.
- Sending login events to the server and keeping a login history.
- Sessions managed by the server through cookies.
- Linting/formatting and browser end-to-end tests.
