# Persistent user ID after login — design

## Goal

Know who logged in. After a successful login, the app keeps the user's ID in
the browser until an explicit logout, and any page or form in the app can read
it. Other forms will need it later.

## Decisions

- **login() returns the userId instead of taking it as a parameter.** Chosen:
  `login(username, password)` keeps its signature and returns
  `{ success, user, userId }`. Rejected: a `userId` parameter, because before
  login the client has no verified ID, so a passed-in value is an unchecked
  claim that anyone could fake. Also rejected: server-only tracking, because
  the backend is a stub and other forms need the ID on the client now.
- **localStorage, kept until logout.** Chosen: localStorage, so the ID survives
  reloads, new tabs and browser restarts. Rejected: sessionStorage (cleared
  when the tab closes and not shared between tabs, so users log in more often)
  and a server-set HttpOnly cookie (needs a real API that doesn't exist yet).
  Accepted cost: on a shared computer the user stays logged in until someone
  logs out.
- **logout() function only, no UI.** Chosen: `Session.logout()` with no logout
  button. Rejected: adding a button to `index.html` now, which would design
  page UI before the other forms exist.
- **A plain `session.js` script exposing a global `Session`.** Chosen: it
  matches how the app loads scripts today, with no build step and no server.
  Rejected: ES modules, which would change how every script loads and stop the
  app running from `file://`.
- **login() stays free of side effects; the caller saves the ID.** Chosen: the
  submit handler calls `Session.setUserId(result.userId)`. Rejected: having
  `login()` write to storage itself, which makes it harder to test. Accepted
  cost: any future login path must also call `Session.setUserId`.
- **Tests use node:test with no new dependencies.** Chosen: Node's built-in
  runner, run by `npm test`. Rejected: Jest + jsdom (adds dependencies and
  config to a repo that has none) and manual-only checks (nothing guards the
  forms that will depend on this later). Accepted cost: the browser form
  wiring has no automated test.

## Components

### `session.js` (new, repo root)

- `createSession(storage)` returns an object with:
  - `setUserId(id)`: saves `id` under the key `userId`. Throws a `TypeError`
    if `id` isn't a string or is empty.
  - `getUserId()`: returns the saved string, or `null`.
  - `logout()`: removes the key.
- Storage failure: if a call to `storage` throws, log one `console.warn` and
  keep the value in memory for the rest of the page's life. Set, get and
  logout keep working, but the ID won't survive a reload.
- Browser: when `window` exists, define `window.Session =
  createSession(window.localStorage)`. Reading `window.localStorage` can
  itself throw, so a failure there also switches to in-memory mode.
- Node: when `module` exists, `module.exports = { createSession }`.
- No other dependencies.

### `app.js` (changed)

- On success `login(username, password)` returns
  `{ success: true, user: username, userId: "user-" + username }`. A comment
  marks the userId as a stub for the ID the real API at `API_ENDPOINT` will
  return.
- In the submit handler, after `login()`:
  `if (result.success) Session.setUserId(result.userId);`
- The form wiring sits inside `if (typeof document !== "undefined")`, so the
  file can be loaded in Node.
- When `module` exists, `module.exports = { login, validateForm }`.
- `validateForm` and the existing console logging don't change.

### `index.html` (changed)

- Add `<script src="session.js"></script>` before
  `<script src="app.js"></script>`.

### Future pages

- Load `session.js` before the page's own script, then call
  `Session.getUserId()`. A `null` result means nobody is logged in.

## Data flow

1. The user submits the login form.
2. `validateForm` passes, and `login()` returns `{ success: true, userId }`.
3. The handler calls `Session.setUserId(userId)`, which writes to
   localStorage.
4. Any page that loads later calls `Session.getUserId()` and gets the ID back.
5. `Session.logout()` removes the ID, after which `getUserId()` returns
   `null`.

## Testing

- `package.json` gets `"scripts": { "test": "node --test" }`.
- `test/session.test.js` uses a fake storage object (a `Map` with `getItem`,
  `setItem` and `removeItem`) and checks that:
  - `getUserId()` returns `null` at first
  - after `setUserId("u1")`, `getUserId()` returns `"u1"`, and a second
    `createSession` built on the same storage also returns `"u1"` (standing
    in for a reload or another page)
  - after `logout()`, `getUserId()` returns `null`
  - `setUserId("")` and `setUserId(undefined)` throw `TypeError`
  - with a storage object that throws on every call, set, get and logout
    still work in memory, and `console.warn` is called
- `test/app.test.js` checks that `login("alice", "pw")` returns
  `{ success: true, user: "alice", userId: "user-alice" }`.
- One manual browser check: log in, reload the page, and confirm that
  `Session.getUserId()` in the console returns `"user-alice"`. Then run
  `Session.logout()` and confirm it returns `null`.
- Work test-first (TDD).

## Out of scope

- A logout button or any other UI change.
- Real API calls, server-side sessions or authentication.
- Changes to `src/` (the separate Node greeting code).
