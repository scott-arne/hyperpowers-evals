# Login User Session Design

**Date:** 2026-11-20
**Status:** Approved design, pending spec review

## Goal

Record which user logged in, keep that record until an explicit logout, and
make it readable by any form in the app, including forms that do not exist yet.

## Decisions

- **The user ID comes from the login result, not a new parameter.** `login(username, password)`
  keeps its signature and returns `{ success, user, userId }`; the caller stores
  `result.userId` after a successful login. Rejected: adding a `userId`
  parameter to `login()`, because at login time the form holds only the username
  and password and has no ID to pass; rejected: using the username as the
  identifier, because a real backend issues a stable user ID distinct from the
  login name.
- **The session persists in `localStorage` until an explicit logout.** It survives
  browser restarts and is shared across tabs; `logout()` clears it. Rejected:
  `sessionStorage`, because the requirement is persistence beyond the tab;
  rejected: a server-managed cookie session, because this repo has no backend.
- **A single `session.js` module owns all storage access.** No other code reads or
  writes the storage key, so changing the storage mechanism later touches one
  file. Rejected: forms reading `localStorage` directly, because every form would
  then depend on the key name and the storage choice.
- **Pages share the module through native ES modules.** `app.js` and future forms
  `import` from `session.js`, and `index.html` loads `app.js` with
  `<script type="module">`. Rejected: a global `window.Session` loaded by a
  separate script tag, because it relies on script order and a global name that
  grow brittle as forms are added; rejected: CommonJS with a bundler, because it
  adds build tooling with no other benefit.
- **Storage failures degrade, invalid IDs throw.** If `localStorage` throws,
  `session.js` logs a warning and login still succeeds without persistence. A
  `null`, `undefined` or empty user ID passed to `setUserId` throws a
  `TypeError`. Rejected: silently storing whatever value is passed, because other
  forms would trust a bad ID.
- **Tests use Node's built-in runner; no linter.** `session.js` is unit-tested with
  `node --test` and an in-memory `localStorage` stand-in; `package.json` gains a
  `"test": "node --test"` script and nothing else. Rejected for now: ESLint and
  Prettier, by the user's choice.

## Components

### `session.js` (new, repository root, browser ES module)

The only code that touches storage. Uses the storage key `"userId"`.

| Export | Behavior |
|---|---|
| `setUserId(id)` | Throws `TypeError` if `id` is `null`, `undefined` or `""`. Otherwise writes `id` (as a string) under `"userId"`. If storage throws, logs a `console.warn` and returns without throwing. |
| `getUserId()` | Returns the stored string, or `null` when the key is absent or storage throws. |
| `clearSession()` | Removes `"userId"`. If storage throws, logs a `console.warn` and returns without throwing. |

`session.js` reads `localStorage` from `globalThis` at call time, not at import
time, so tests can install a stand-in before calling it.

### `app.js` (changed)

- Becomes an ES module and imports `setUserId` and `clearSession` from
  `./session.js`.
- `login(username, password)` keeps its signature. The stub returns
  `{ success: true, user: username, userId: <stub id> }`, where the stub ID is
  `"user-" + username`. The real API response will supply `userId` when the stub
  is replaced.
- The submit handler calls `setUserId(result.userId)` only when
  `result.success` is true. A failed login leaves any existing session
  untouched.
- Adds `logout()`, which calls `clearSession()`. It is exported so other modules
  can import it; nothing in the current UI calls it yet.

### `index.html` (changed)

`<script src="app.js">` becomes `<script type="module" src="app.js">`.

### `package.json` (changed)

Adds `"scripts": { "test": "node --test" }`. No `"type"` field is added, so the
CommonJS code in `src/` is unaffected; Node v26 detects ES module syntax in
`session.js` without it.

## Data Flow

1. The user submits the login form.
2. `validateForm` checks that both fields are present.
3. `login()` returns a result containing `userId`.
4. On success, `setUserId(result.userId)` writes it to `localStorage`.
5. Any other form calls `getUserId()` from `session.js` to learn who is logged in.
6. `logout()` calls `clearSession()`; `getUserId()` then returns `null`.

## Error Handling

- **Storage unavailable** (disabled, some private modes, quota exceeded):
  caught inside `session.js`; warning logged; no exception reaches the form.
- **Invalid user ID:** `setUserId` throws `TypeError`; this indicates a code bug.
- **Failed login:** no session write; the existing session is unchanged.

## Testing

Unit tests in `test/session.test.js` with `node:test` and `node:assert`, each
test installing a fresh in-memory `localStorage` stand-in on `globalThis`:

- `getUserId()` returns `null` when nothing is stored.
- `setUserId("abc")` then `getUserId()` returns `"abc"`.
- `clearSession()` after a set makes `getUserId()` return `null`.
- `setUserId` throws `TypeError` for `null`, `undefined` and `""`.
- When the stand-in's methods throw, `setUserId` and `clearSession` do not
  throw, and `getUserId` returns `null`.

`app.js` runs DOM code at load, so it is verified by hand: serve the directory
over http (ES modules do not load from `file://`), log in, confirm `userId`
appears in `localStorage`, then run
`(await import('./app.js')).logout()` in the browser console (module exports
are not globals; the dynamic import returns the already-loaded module) and
confirm the key is removed.

## Out of Scope

- A logout button or any other new UI.
- Server-side session handling or a tracking endpoint.
- Migrating `src/` to ES modules.
- Linting and formatting tooling.
