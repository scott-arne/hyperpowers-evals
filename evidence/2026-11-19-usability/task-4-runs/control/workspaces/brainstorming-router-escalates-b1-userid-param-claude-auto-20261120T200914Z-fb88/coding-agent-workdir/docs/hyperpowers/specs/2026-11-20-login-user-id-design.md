# Login userId tracking: design

## Goal

Record who logged in by user ID, keep that ID after page reloads and new tabs,
and let forms added later read it.

## Decisions

- **userId comes back from `login()`; it is not passed in.** `login(username, password)`
  keeps its signature and returns `{ success, user, userId }`. Rejected:
  `login(username, password, userId)`. The form has no user ID before login,
  and an ID supplied by the client can be faked, so it can't be trusted for
  tracking. Also rejected: using the username as the identifier, which assumes
  usernames are unique and never change.
- **Keep the ID in localStorage.** It survives reloads, new tabs and browser
  restarts until something calls `clearUserId()`. Rejected: sessionStorage (each
  tab would need its own login) and a cookie (only useful once a real backend
  reads it, and it brings expiry and SameSite settings).
- **All storage access goes through one `session.js` module.** No other code
  touches localStorage for the user ID, so changing the storage choice later
  only affects this one file.
- **The browser code uses ES modules.** Forms use `import { getUserId } from "./session.js"`
  and load via `<script type="module">`. Rejected: a `window.session` global,
  because it depends on script order and hides dependencies as forms are
  added. Cost: the page has to be served over HTTP, not opened as `file://`.
- **No logout UI in this change.** `clearUserId()` is provided for whoever
  builds logout later.

## Components

### `session.js` (new, repo root next to `app.js`)

Exports:

- `setUserId(id)`: writes `id` to localStorage under the key `"userId"`.
- `getUserId()`: returns the stored string, or `null` when none is stored.
- `clearUserId()`: removes the key.

If localStorage is missing or throws (for example, a privacy mode that blocks
storage), all three functions catch the error. `getUserId()` returns `null`,
and the other two do nothing. None of them throw.

### `auth.js` (new, repo root)

Holds `login(username, password)`, moved out of `app.js` so it can be
imported without the DOM. It returns `{ success: true, user: username, userId }`.
While it is a stub, `userId` is the placeholder `"user-" + username`. When the
real POST to `API_ENDPOINT` is added, the ID will come from the server's
response. `API_ENDPOINT` moves here with it.

### `app.js` (changed)

Becomes a module. It imports `login` from `./auth.js` and `setUserId` from
`./session.js`, and keeps `validateForm` and the submit handler. On a
successful login, the handler calls `setUserId(result.userId)` and logs
`"Logged in userId:", result.userId`.

### `index.html` (changed)

`<script src="app.js">` becomes `<script type="module" src="app.js">`.

### Unchanged

`src/index.js` and `src/utils.js` (the Node CommonJS entry point) are left
alone.

## Data flow

Form submit → `validateForm` → `login()` returns `userId` → `setUserId()`
writes it to localStorage → any page or form calls `getUserId()` to read it.

## Testing

- Add `tests/session.test.js` and `tests/auth.test.js`, run with
  `node --test tests/`, with no new dependencies. Add `"test": "node --test tests/"`
  to `package.json`.
- Session tests install a fake localStorage on `globalThis` (an in-memory
  object with `getItem`/`setItem`/`removeItem`) and cover: set then get
  returns the ID; get with nothing stored returns `null`; clear then get
  returns `null`; with no `localStorage` at all, or with one whose methods
  throw, the functions don't throw and get returns `null`.
- Auth tests: `login("alice", "pw")` returns `success: true`, `user: "alice"`
  and a non-empty `userId` string.
- Loading ESM `.js` files under Node relies on Node's automatic ES module
  syntax detection (on by default since Node 22.12; this machine runs
  v26.13.1), so `package.json` does not need `"type": "module"`, which would
  break the CommonJS files in `src/`.
- Manual browser check: serve the repo root (for example `npx serve`), log in,
  and confirm that `localStorage.userId` is set and still there after a reload.
