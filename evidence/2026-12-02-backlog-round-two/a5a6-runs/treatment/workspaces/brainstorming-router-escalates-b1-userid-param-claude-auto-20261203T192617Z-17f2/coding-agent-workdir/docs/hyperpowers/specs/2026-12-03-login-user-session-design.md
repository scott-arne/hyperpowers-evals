# Login user session: track who logged in

## Goal

After a successful login, the app knows the logged-in user's ID and keeps it
for the rest of the browser tab's life, so that any current or future form can
ask "who is logged in?" through one small module.

Out of scope: logout UI, real API integration, server-side sessions, linting,
end-to-end tests.

## Global Constraints

- Browser code uses native ES modules; no bundler, no build step.
- The page is served over HTTP for development (e.g. `npx serve`); `file://`
  is no longer supported because ES modules do not load from it.
- No new dependencies. Unit tests use Node's built-in runner (`node --test`,
  Node 26 in this environment).
- Existing CommonJS code in `src/` stays unchanged and must keep working.
- The stored userId identifies the user to the page only. It is not proof of
  identity; anything security-sensitive must be checked server-side.

## Components

### `session.js` (new)

The only code that touches browser storage. Uses `sessionStorage` under the key
`"userId"`.

- `setUserId(id)`: stores `String(id)`. Returns `true` on success, `false` if
  storage threw (and logs a `console.warn`).
- `getUserId()`: returns the stored string, or `null` if absent or if storage
  threw.
- `clearSession()`: removes the key; swallows storage errors. No caller yet;
  exists for a future logout and for tests.

Each function reads `globalThis.sessionStorage` at call time (not at import),
so tests can install a fake before calling.

### `auth.js` (new, extracted from `app.js`)

- `login(username, password)`: signature unchanged. The stub returns
  `{ success: true, user: username, userId: "user-" + username }`. A comment
  marks that the real userId will come from the `API_ENDPOINT` response. The
  log line includes the userId and never the password.
- `validateForm(formData)`: moved unchanged.
- `API_ENDPOINT` moves here with `login()`.

`auth.js` does not import `session.js`; persistence is the caller's job.

### `app.js` (reduced to DOM wiring)

- Imports `login`, `validateForm` from `./auth.js` and `setUserId` from
  `./session.js`.
- On submit: validate; on valid, call `login()`; if `result.success` and
  `result.userId` are both truthy, call `setUserId(result.userId)`. Otherwise
  leave any existing session untouched. Existing console logging is kept.

### `index.html`

- `<script src="app.js">` becomes `<script type="module" src="app.js">`.

### Future consumers

Other forms `import { getUserId } from "./session.js"`; `null` means no user is
logged in.

## Data flow

1. User submits the login form.
2. `app.js` validates, then calls `login(username, password)`.
3. `login()` returns `{ success, user, userId }`.
4. On success with a userId, `app.js` calls `setUserId(userId)`.
5. Any later code in the same tab calls `getUserId()`.

A new successful login in the same tab overwrites the previous userId.

## Error handling

- Storage unavailable or throwing (private modes, disabled storage, quota):
  `session.js` catches; login still succeeds, the user is just not remembered.
- Failed login or missing userId: nothing is stored; the previous session, if
  any, is left as is.

## Testing

- `package.json` gains `"scripts": { "test": "node --test" }`.
- `session.test.js`: set/get/clear round-trip against a fake `sessionStorage`
  on `globalThis`; `getUserId()` returns `null` when empty; `setUserId()` stores
  a number as a string; a fake storage that throws makes `getUserId()` return
  `null`, `setUserId()` return `false`, and `clearSession()` not throw.
- `auth.test.js`: `login()` returns `success: true`, `user`, and a non-empty
  `userId`; `validateForm()` keeps its current results for complete and
  incomplete input.
- Manual check: serve the directory, log in through the form, confirm
  `sessionStorage.getItem("userId")` in devtools, reload and confirm it
  persists, open a new tab and confirm it does not.
- The existing `src/index.js` still runs with `node src/index.js`.

## Decisions

- **Return userId from `login()` rather than take it as a parameter.** The
  caller has no userId before authenticating, and a caller-supplied one is
  untrusted. Rejected: `login(username, password, userId)`.
- **Persist in `sessionStorage`.** Survives reloads, scoped to one tab, no
  stale-login or expiry handling needed. Rejected: `localStorage` (needs
  logout and expiry, more scope now) and server cookie (correct long term but
  needs a backend; `login()` is a stub). The `session.js` interface is the seam
  for switching later.
- **Native ES modules.** Explicit dependencies, no globals, no script-order
  coupling. Rejected: a `window.Session` global loaded by a separate script
  tag. Cost accepted: the page must be served over HTTP.
- **Extract `login()`/`validateForm()` into `auth.js`.** `app.js` touches the
  DOM at import time, so its functions cannot be imported in Node tests.
- **`app.js` persists the userId, not `login()`.** Keeps `login()` free of
  storage side effects and testable in isolation.
- **Unit tests with `node --test` only.** No dependencies. Rejected for now:
  ESLint/Prettier and end-to-end browser tests.
