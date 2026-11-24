# Login session tracking — design

## Goal

Record who logged in, so that other forms added to the app later can read the
current user's id. The id must last across page reloads and browser restarts
until the user logs out.

## Decisions

- **Shared session as an ES module.** A new `session.mjs` ES module, imported by
  `app.js` and by future forms. Rejected: a global `window.Session` object,
  because nothing declares the dependency and script order matters on every
  page; and a bundler, which is unneeded for one shared module. Cost accepted:
  module scripts do not load from `file://`, so the page must be served over
  HTTP.
- **userId comes from login's result, not a new parameter.** `login(username,
  password)` keeps two arguments and returns `{ success, userId, user }`.
  Rejected: `login(username, password, userId)`, because the client does not
  know its id before authenticating, a client-supplied id can be faked, and the
  signature would have to change again once a real backend returns ids.
  Rejected: using the username as the id, which breaks if usernames change or
  the backend uses other ids.
- **Persist in localStorage until logout.** Rejected: sessionStorage, which
  clears on tab close and is not shared between tabs, so forms in other tabs
  would not see the user.
- **Current session only, no login history.** Rejected for now: a browser-side
  event history (easy to wipe or fake) and a server-side audit log (needs an
  API this repo does not have).

## Components

### `session.mjs` (new, ES module)

Stores a single record under the localStorage key `currentUser`:

```js
{ userId: string, username: string, loggedInAt: string /* ISO 8601 */ }
```

Exports:

- `setCurrentUser({ userId, username }, storage = localStorage)` saves the
  record and sets `loggedInAt` to the current time. Returns `true` if saved and
  `false` if storage threw, in which case it calls `console.warn`.
- `getCurrentUser(storage = localStorage)` returns the record, or `null` when
  the key is missing, the value is not valid JSON, or `userId` is not a
  non-empty string. If storage throws, it calls `console.warn` and returns
  `null`.
- `logout(storage = localStorage)` removes the key. If storage throws, it
  calls `console.warn` and does not rethrow.

The `storage` parameter accepts any object with `getItem`, `setItem` and
`removeItem`. Tests use it to pass in-memory and throwing fakes.

### `login(username, password)` in `app.js`

- Same signature. Returns `{ success: true, userId, user: username }`.
- The stub derives a stable `userId` from the username: `"user-"` followed by
  the lowercase hex of a simple string hash (e.g. FNV-1a 32-bit), so the same
  username always gets the same id. A comment marks where the real
  `API_ENDPOINT` response will provide `userId` instead.
- `login` moves into a module (`auth.mjs`, exported) so it can be tested without
  the DOM. `app.js` keeps only the form wiring.

### Form handler in `app.js`

When the submit handler gets `result.success`, it calls
`setCurrentUser({ userId: result.userId, username: result.user })`. If saving
fails, login still counts as successful; the user just is not remembered.

### `index.html`

`<script src="app.js">` becomes `<script type="module" src="app.js">`.

## Data flow

form submit → `validateForm` → `login(username, password)` →
`{ success, userId, user }` → `setCurrentUser(...)` → localStorage
`currentUser` → any later form calls `getCurrentUser()`.

## Error handling

| Situation | Behavior |
|---|---|
| localStorage unavailable or full on save | `console.warn`, `setCurrentUser` returns `false`, login proceeds |
| Stored value is corrupt or missing `userId` | `getCurrentUser` returns `null` (treated as logged out) |
| Storage throws on read or remove | `null` / no-op with `console.warn` |

## Testing

- The new modules use the `.mjs` extension so Node treats them as ES modules
  without adding `"type": "module"` to the root `package.json`, which would
  break the CommonJS code in `src/`. Tests live in `test/*.test.mjs`. `app.js`
  is browser-only and is not imported by tests.
- `package.json` gets `"scripts": { "test": "node --test test/" }`. No dependencies.
- `session.mjs` tests with an in-memory fake storage: save then read back; read
  when empty returns `null`; logout clears; corrupt JSON returns `null`; a
  record without `userId` returns `null`; a throwing `setItem` returns `false`
  without throwing; a throwing `getItem` returns `null`.
- `auth.mjs` tests: `login` returns `success: true` and a non-empty `userId`;
  the same username gives the same `userId`; different usernames give
  different ids.

## Out of scope

Logout button or other UI, real server calls, login history or auditing, and
changes to `src/`.
