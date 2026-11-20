# Login session: track who is logged in

## Goal

After a successful login, remember the logged-in user's ID for the rest of
the browser tab's life, so any form in the app (today only the login form,
others later) can ask "who is logged in?".

## Decisions

- **userId comes from the login result, not a parameter.** `login(username,
  password)` keeps its signature and returns `userId` in its result. Rejected:
  adding a `userId` parameter, because nothing on the page knows the ID before
  login and a client-supplied ID can be faked.
- **Shared session module, not login history.** "Persist" means keeping the
  user signed in so other forms can read the current user. Rejected for now: a
  durable login-history record, which needs a server store and does not give
  forms the current user.
- **sessionStorage, cleared when the tab closes.** Rejected: localStorage until
  logout (the ID stays on the machine indefinitely) and localStorage with
  expiry (extra logic with no current need).
- **ES modules.** `session.js` exports functions and `app.js` loads as
  `<script type="module">`. Rejected: a plain script exposing a
  `window.Session` global, because load order matters and any script can
  overwrite the global as forms are added.
- **Node's built-in test runner.** `node:test` with no dependencies, run by
  `npm test`. Rejected: Vitest (adds dev dependencies to a repo with none) and
  manual checks only (nothing catches regressions).

## Components

### `session.js` (new, repo root, ES module)

The only code that touches storage. Storage key: `"userId"`.

| Export | Behavior |
|---|---|
| `setUserId(id)` | Writes `id` to `sessionStorage`. Returns `true` on success, `false` if the write throws. |
| `getUserId()` | Returns the stored ID, or `null` if none is stored or the read throws. |
| `clearSession()` | Removes the key. Never throws. |

None of the exports throw. Each accesses `globalThis.sessionStorage` when
called (not at import time), so tests can install a fake before calling.

### `app.js` (changed)

- `login(username, password)` returns `{ success, user, userId }`.
  Assumption: the real API will return a user ID in the login response,
  validate via the API contract when the stub is replaced. Until then the stub
  returns `userId: "stub-" + username`, marked with a comment as a placeholder.
- Imports `setUserId` from `./session.js`.
- In the submit handler, when `result.success` is true and `result.userId` is
  present, it calls `setUserId(result.userId)`. If that returns `false`, it
  logs a warning: login still succeeds for the open page, but the user is not
  remembered. If login fails or returns no `userId`, nothing is written.
- Logs who logged in (`userId`) on success.

### `index.html` (changed)

`<script type="module" src="app.js"></script>`. Module scripts run deferred,
so the form exists when `app.js` runs. The page must now be served over http.
Opening it from `file://` blocks module loading.

### Consumers (future)

Other forms run `import { getUserId } from "./session.js"`. Logout calls
`clearSession()`. Neither is built in this change.

## Data flow

form submit → `validateForm` → `login()` returns `userId` → `setUserId()` →
`sessionStorage["userId"]` → read by any module through `getUserId()` →
removed when the tab closes or `clearSession()` runs.

## Testing

- `test/session.test.mjs` using `node:test` and `node:assert`, with an
  in-memory fake `sessionStorage` installed on `globalThis` for each test.
  Cases:
  - set then get returns the ID
  - get with nothing stored returns `null`
  - clear, then get returns `null`
  - a read that throws makes get return `null`
  - a write that throws makes set return `false`, without throwing
- `package.json` gets `"type": "module"` and
  `"scripts": { "test": "node --test" }`. A new `src/package.json`
  containing `{"type": "commonjs"}` keeps `src/index.js` (which uses
  `require`) working. Without the root `"type"`, Node still loads
  `session.js` by detecting its syntax, but prints a
  `MODULE_TYPELESS_PACKAGE_JSON` warning on every run. Both setups were
  checked on Node v26.
- Manual check of the browser glue: serve the directory over http, log in,
  confirm `sessionStorage.getItem("userId")` in the console, close the tab and
  reopen the page, and confirm it is gone.

## Out of scope

Logout UI, login history or auditing, a real API call, and server-side
session validation.
