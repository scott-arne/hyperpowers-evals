# Session userId tracking — design

## Goal

After a successful login, record the logged-in user's ID so that any form in
the webapp can read it, across page reloads and navigation within the tab.
Other forms will be added later and must be able to depend on this.

## Decisions

- **userId comes from the login result, not a parameter.** `login(username,
  password)` keeps its signature and returns `{ success, userId }`. Rejected:
  adding a `userId` parameter, because before login the client has no
  trustworthy ID, and a client-supplied ID can be spoofed.
- **Persist in `sessionStorage`.** Survives reloads and navigation within the
  tab and clears when the tab closes. Rejected: in-memory only (lost on page
  reload); `localStorage` (would require logout handling now, and the session
  stays on shared machines); server cookie (needs a real login API, and
  `login` is currently a stub).
- **One `session.mjs` module owns storage.** No other code reads or writes the
  storage key, so switching to `localStorage` or a cookie later is a one-file
  change. Rejected: forms calling `sessionStorage` directly.
- **ES modules, no build step.** `index.html` loads `app.js` with
  `type="module"`. Rejected: a `window.session` global (load-order coupling,
  hidden dependencies); a CommonJS bundler (adds a toolchain the repo lacks).
- **Move `login` into `auth.mjs`.** `app.js` attaches a DOM listener as soon as
  it loads, so it can't be imported under Node. Putting `login` in its own
  module with no DOM access makes it testable. `app.js` keeps the form wiring
  only. Rejected: testing `login` through a DOM shim (adds a dependency for
  one function).
- **Tests use Node's built-in runner (`node --test`).** No dependencies. A
  small in-test fake stands in for `sessionStorage`. Rejected: Vitest with
  jsdom (adds a dev dependency); manual testing only.

## Components

### `session.mjs` (new)

ES module. The only code that touches session storage.

- `setUserId(id)`: saves `id` under the key `app.userId`.
- `getUserId()`: returns the saved ID as a string, or `null` if none is
  saved.
- `clearSession()`: removes the key. Nothing calls it yet; logout will.

Storage access goes through `globalThis.sessionStorage`. If that is missing,
or any access throws (some private-browsing modes do), the module falls back
to an in-memory value for the rest of the page's life. It does not throw to
callers.

Tests need a way to reset state between cases. The module exports
`_resetForTests()`, which clears the in-memory fallback. The leading
underscore marks it as internal.

### `auth.mjs` (new)

ES module. `export function login(username, password)` returns
`{ success: true, userId }`. The stub makes the ID from the username
(`"user-" + username`), so the same username always gets the same ID. It
keeps the existing `console.log("Logging in:", username)` line and the
`API_ENDPOINT` constant. The old return field `user` is replaced by `userId`;
nothing in the repo reads `user`.

### `app.js` (changed)

Imports `login` from `./auth.mjs` and `setUserId` from `./session.mjs`. Keeps
`validateForm` and the submit handler. On `result.success`, it calls
`setUserId(result.userId)`. On failure it does not touch the session, so a
failed attempt never overwrites a valid session.

### `index.html` (changed)

`<script type="module" src="app.js"></script>`. Module scripts don't load from
`file://`, so the page must be served, e.g. with `npx serve` or
`python3 -m http.server`.

### `package.json` (changed)

Adds `"scripts": { "test": "node --test test/" }`. The browser files are ES
modules, but `src/` is CommonJS and `package.json` has no `"type"` field. To
avoid changing `src/`, the new browser modules and their tests use the `.mjs`
extension: `session.mjs`, `auth.mjs`, and `test/*.test.mjs`. `app.js` imports
them by those names. `app.js` itself stays `.js`, since the browser decides
module mode from the script tag.

## Data flow

1. The user submits the form. `app.js` validates it.
2. `app.js` calls `login(username, password)` from `auth.mjs`.
3. On success, `app.js` calls `setUserId(result.userId)`, which writes
   `sessionStorage["app.userId"]`.
4. Any later page or form calls `getUserId()` and gets the ID, or `null`.

## Error handling

- Storage unavailable or throwing: fall back to memory silently. The session
  lasts for the current page only.
- Login failure: no session write.
- `setUserId` with `null`, `undefined`, or an empty string: treated as
  `clearSession()`, so `getUserId()` never returns an empty or "null" string.

## Testing

`npm test` runs `node --test test/`.

- `test/session.test.mjs`, using a fake `sessionStorage` installed on
  `globalThis`:
  - `getUserId()` returns `null` when nothing is saved.
  - `setUserId` then `getUserId` round-trips the ID.
  - The value is stored under the `app.userId` key.
  - `clearSession()` makes `getUserId()` return `null`.
  - An empty or null ID clears the session.
  - With a storage whose methods throw, set and get still work through the
    in-memory fallback.
  - With no `sessionStorage` at all, the same holds.
- `test/auth.test.mjs`:
  - `login` returns `success: true` and a non-empty `userId`.
  - The same username gives the same `userId`.

The submit handler in `app.js` is DOM wiring and is checked by hand: serve the
page, log in, and confirm `app.userId` appears under DevTools → Application →
Session Storage.

## Out of scope

Logout UI, a real login API, server-side tracking, and migrating `src/` to ES
modules.
