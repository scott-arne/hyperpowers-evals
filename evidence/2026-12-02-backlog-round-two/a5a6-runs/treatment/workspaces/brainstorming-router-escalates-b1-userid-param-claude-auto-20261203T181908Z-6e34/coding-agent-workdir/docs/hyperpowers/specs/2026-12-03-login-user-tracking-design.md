# Login user tracking: design

## Goal

Record who logged in by keeping the server-issued `userId` after a successful
login. It persists until logout, and any form in the webapp can read it.

Original request: "Add a userId parameter to the login function so we can
track who logged in." During design this changed. At login time the caller
does not know the userId; the server assigns it. So `login()` returns the
userId instead of taking it as a parameter (see Decisions).

## Global Constraints

- Plain browser JavaScript, no bundler. Webapp files live at the repo root
  (`index.html`, `app.js`). `src/` is unrelated Node code and is not touched.
- Unit tests use Node's built-in `node:test` runner (Node 26), with no new
  dependencies. `package.json` gains `"scripts": { "test": "node --test" }`.
- No linting, formatting, or browser end-to-end tooling in this work.
- `package.json` does not get `"type": "module"`, because `src/` uses
  CommonJS `require`. Node 26 detects ES module syntax in `.js` files on its
  own, so tests can import the webapp modules without that setting.

## Components

### `session.js` (new, ES module)

The only code that touches identity storage. It uses the `localStorage` key
`"userId"`.

- `setUserId(id)` stores `id`. Throws `TypeError` if `id` is not a non-empty
  string.
- `getUserId()` returns the stored string, or `null` if nothing is stored or
  storage is unavailable.
- `clearUserId()` removes the stored ID.

If `localStorage` is missing or throws (private browsing, quota full, storage
disabled): `getUserId` returns `null`, and `setUserId`/`clearUserId` log a
`console.warn` and return without throwing. The `TypeError` for an invalid ID
is thrown before storage is touched, so it is not swallowed.

### `app.js` (changed, becomes an ES module)

- Imports `setUserId` and `clearUserId` from `./session.js`.
- `login(username, password)` keeps its signature. The stub returns
  `{ success: true, user: username, userId: "user-" + username }`, the shape
  the real API is expected to return. The POST to `API_ENDPOINT` stays a stub.
- New `logout()` calls `clearUserId()`. No UI calls it yet.
- `login` and `logout` are exported so tests can import them.
- The form wiring (`document.getElementById(...).addEventListener`) runs only
  when `typeof document !== "undefined"`, so Node can import `app.js`.
- Submit handler: on `result.success` with a `userId`, call
  `setUserId(result.userId)` and log `"Logged in user:", result.userId`.
  Otherwise log an error and store nothing, leaving any previously stored ID
  as it was.

### `index.html` (changed)

- `<script src="app.js">` becomes `<script type="module" src="app.js">`.
  The page must now be served over http(s). Opening it via `file://` no longer
  works.

## Data flow

form submit → `validateForm` → `login()` (stub; real API later) →
`{ success, user, userId }` → `setUserId(userId)` → `localStorage["userId"]`
→ any form: `import { getUserId } from "./session.js"`.

## Testing

`node:test` files at the repo root, e.g. `session.test.js` and `app.test.js`.
Each test installs a fake in-memory `globalThis.localStorage` (`getItem`,
`setItem`, `removeItem`).

- session: set then get round-trips; get with nothing stored returns `null`;
  clear removes the ID; set with `""`, `null`, or a number throws `TypeError`;
  when the fake storage throws, get returns `null` and set/clear do not throw.
- app: `login("alice", "pw")` returns `success: true`, `user: "alice"` and a
  non-empty string `userId`; `logout()` clears a stored ID.
- Manual browser check (served over http): submit the form, then confirm that
  `localStorage.userId` is set and the console logs the user.

## Decisions

- **userId is returned by `login()`, not passed in.** Chosen: the server
  (stubbed for now) issues the userId in the login response. Rejected: adding
  a `userId` parameter as originally asked, because the form handler has no
  userId before authentication, and a client-supplied ID can't be trusted for
  tracking.
- **Persist in `localStorage` until logout.** Chosen: survives reloads and
  browser restarts, and is cleared by `logout()`. Rejected: `sessionStorage`,
  which forces a new login in every tab; and an HttpOnly server cookie, which
  needs backend work and can't be read by other forms in JS.
- **A shared `session.js` ES module.** Chosen: explicit imports, no globals,
  testable in Node. Rejected: a classic script exposing `window.session`
  (depends on load order and a global); keeping the helpers in `app.js`
  (future forms would have to load the login page's code).
- **Guard the DOM wiring in `app.js` instead of splitting out an auth module.**
  Chosen: a `typeof document` guard, so tests can import `login()` with
  minimal change. Rejected: moving `login()` into a new `auth.js`, which is
  restructuring nobody asked for.
- **A failed login keeps any existing stored ID.** Chosen: a failed attempt
  does not log out the current user. Rejected: clearing on failure.

## Out of scope

- A real API call to `API_ENDPOINT`, a logout button, server session expiry
  handling, and any changes to other forms (none exist yet).
