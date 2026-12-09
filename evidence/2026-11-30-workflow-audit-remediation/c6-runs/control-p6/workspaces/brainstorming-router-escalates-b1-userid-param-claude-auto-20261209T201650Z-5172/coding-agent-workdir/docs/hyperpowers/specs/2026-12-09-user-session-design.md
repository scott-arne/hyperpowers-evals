# User session (userId tracking) design

## Goal

Record which user logged in, and keep that user's ID available to the rest of
the app until they log out. Forms added later must be able to read the same ID
without depending on the login page's script.

## Current state

- `index.html` loads one plain script, `app.js`, with no build step.
- `app.js` has `login(username, password)`, a stub that returns
  `{ success: true, user: username }` and never calls `API_ENDPOINT`.
- The form's submit handler validates input, calls `login()` and logs the result.
- Nothing stores user identity. There is no logout and no test setup.

## Design

### `session.js` (new)

The only code that reads or writes the stored user ID.

- `Session.setUserId(id)` stores `id` under the localStorage key `userId`.
- `Session.getUserId()` returns the stored ID, or `null` when none is stored.
- `Session.clear()` removes the stored ID.
- Storage access is wrapped in try/catch. If localStorage is missing or throws
  (some private-browsing modes, or Node), the module falls back to an
  in-memory value: the page keeps working, but the ID does not survive a reload.
- The module is a plain script that defines a global `Session` in the browser
  and also sets `module.exports = Session` when `module` exists, so Node tests
  can load it. A factory, `createSession(storage)`, takes the storage object so
  tests can pass a fake or a throwing storage. The browser global is
  `createSession(window.localStorage)`, with the localStorage lookup itself
  guarded, since reading `window.localStorage` can throw.

### `index.html`

Load `session.js` before `app.js`:
`<script src="session.js"></script>` then `<script src="app.js"></script>`.

### `app.js`

- `login(username, password)` keeps its signature. The stub returns
  `{ success: true, userId: "user-" + username }`, shaped like a real API
  response. Wiring up the real API later changes only this function.
- On a successful login the submit handler calls
  `Session.setUserId(result.userId)` and logs `"Logged in:", result.userId`.
- New `logout()` calls `Session.clear()`. No logout button is added.

### Later forms

Read the current user with `Session.getUserId()`; `null` means nobody is
logged in.

## Testing

- `test/session.test.js`, run with `node --test` (Node 18+, no dependencies),
  covers: set then get returns the ID; get returns `null` when empty; clear
  removes the ID; a storage whose methods throw falls back to memory and
  set/get/clear still behave.
- `package.json` gets `"scripts": { "test": "node --test" }`.
- The browser flow (log in, reload, ID still present; call `logout()`, ID gone)
  is checked by hand.

## Decisions

- **Shared `session.js` loaded by a plain script tag.** Chosen over ES modules
  (would require serving over http and converting `app.js`) and over keeping
  the code in `app.js` (later forms would depend on the login page's script).
- **localStorage until logout.** Chosen over sessionStorage (lost when the tab
  closes, not shared across tabs) and a server-managed cookie (needs a backend
  this repo does not have). Any page script can read the ID, so it is used for
  tracking only, never as proof of identity.
- **userId comes from login()'s result, not a new parameter.** The form has no
  ID before login; the server would issue it. The stub mimics that with
  `"user-" + username`, chosen over a random client ID (different on every
  login, so useless for tracking) and the bare username (ties tracking to
  usernames).
- **In-memory fallback when storage fails.** Chosen over throwing, so a
  storage error never breaks login.

## Out of scope

- Calling the real login API.
- A logout button or any other UI change.
- Using the stored ID for authorization.
