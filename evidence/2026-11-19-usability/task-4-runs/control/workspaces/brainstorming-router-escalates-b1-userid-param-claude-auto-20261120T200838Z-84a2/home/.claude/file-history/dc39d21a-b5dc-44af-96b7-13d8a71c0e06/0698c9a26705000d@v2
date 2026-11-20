# Persisted login session (userId) — design

## Goal

When a user logs in, record who they are (`userId`) so it survives reloads and
can be read by any form in the app, and let them log out.

The original request was "add a `userId` parameter to `login`". That was
dropped: the caller only has the typed username and password, so it cannot
supply an ID. The ID comes back from `login` instead.

## Decisions

- **userId is returned by `login`, not passed in.** `login(username, password)`
  keeps its signature and returns `{ success, userId, user }`. Rejected: a
  `userId` parameter, because the submit handler has no ID before
  authentication.
- **Persist in `localStorage` behind a `session` helper.** One module owns the
  storage key; every other form reads through `session.getUserId()`. Rejected:
  `sessionStorage` (lost on tab close, not shared across tabs) and a
  server-side audit record (no backend in this repo; it would add to client
  storage, not replace it, so it can be layered on later).
- **Logout button that replaces the form while logged in.** Logged-in state
  shows "Logged in as <username>" and a Log Out button in place of the form.
  Rejected: a header bar with the form still visible, and a permanent second
  button under the form (neither shows clearly whether you are logged in).
  Time-based expiry was also rejected for now; it can be added inside the
  helper later without touching callers.
- **Stub returns a placeholder userId.** Until the real POST to `API_ENDPOINT`
  exists, `login` returns `userId: "user-" + username`, marked as a stub.
  Replacing that line with the server response is the only change needed
  later.
- **Tests use Node's built-in `node:test`.** No dependencies; `npm test` runs
  `node --test`. Rejected: Jest/Vitest/jsdom/Playwright, as this would be the
  project's first dependency for a small change. DOM behaviour is verified
  manually in a browser.

## Components

### `session.js` (new)

The only code that touches storage. Defines a global `session` in the browser
and exports the same object via `module.exports` when `module` exists.

Storage: one `localStorage` entry, key `"session"`, value
`JSON.stringify({ userId, username })`.

| Function | Behaviour |
|---|---|
| `setUser({ userId, username })` | Writes the entry. If `localStorage` throws (unavailable, full, blocked), logs the error with `console.error` and returns without throwing. |
| `getUser()` | Returns `{ userId, username }`, or `null` if no entry exists. If the entry fails to parse or lacks a non-empty string `userId`, removes it and returns `null`. If `localStorage` throws, returns `null`. |
| `getUserId()` | `getUser()?.userId ?? null`. |
| `clear()` | Removes the entry. If `localStorage` throws, logs and returns. |

`session.js` reads `globalThis.localStorage` at call time (not at load time),
so tests can install a fake before calling.

### `app.js` (changed)

- `login(username, password)` returns
  `{ success: true, userId: "user-" + username, user: username }` (stub,
  commented as such).
- All DOM wiring runs only when `typeof document !== "undefined"`.
  `login` and `validateForm` are exported via `module.exports` when `module`
  exists.
- Submit handler: after validation, call `login`; only if `result.success`,
  call `session.setUser({ userId: result.userId, username: result.user })`,
  then show the logged-in view.
- Log Out handler: `session.clear()`, then show the login view.
- On load: if `session.getUser()` is non-null, show the logged-in view with its
  username; otherwise show the login view.
- View switching toggles the `hidden` attribute on `#login-form` and
  `#logged-in`, and sets the text of `#current-user`.

### `index.html` (changed)

- New block after the form, hidden by default:
  `<div id="logged-in" hidden>Logged in as <span id="current-user"></span>
  <button type="button" id="logout-button">Log Out</button></div>`
- `<script src="session.js"></script>` before `<script src="app.js"></script>`.

### `package.json` (changed)

Add `"scripts": { "test": "node --test" }`.

## Data flow

- Submit → `validateForm` → `login` → `session.setUser` → logged-in view.
- Reload → `session.getUser()` → logged-in view if a user is stored, else form.
- Log Out → `session.clear()` → form.
- Other forms (future) → `session.getUserId()`.

## Error handling

- Corrupt or malformed stored entry: treated as logged out and removed.
- `localStorage` unavailable or throwing: login still succeeds and the
  logged-in view shows for this page load; the session is just not persisted.
  Reads return `null`.
- `login` failure (`success` falsy): nothing is written and the view does not
  change. (The stub never fails today.)

## Testing

Automated, in `test/` with `node:test` and `node:assert`, using an in-memory
`localStorage` fake installed on `globalThis`:

- `setUser` then `getUser`/`getUserId` round-trips.
- `getUser`/`getUserId` return `null` when nothing is stored.
- `clear` removes the stored user.
- Corrupt JSON, and JSON without `userId`, make `getUser` return `null` and
  remove the entry.
- A `localStorage` whose methods throw makes no call throw; reads return
  `null`.
- `login` returns `success: true` with a non-empty string `userId`.

Manual, in a browser opening `index.html`: logging in swaps the form for
"Logged in as …"; reload keeps that state; Log Out restores the form and a
reload stays logged out.

## Out of scope

- A real API call to `API_ENDPOINT`.
- Server-side recording of logins.
- Session expiry.
- Updating `src/index.js` / `src/utils.js` (unrelated Node entry point).
