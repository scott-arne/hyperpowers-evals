# Login userId and Session Module — Design

## Goal

Know who logged in. A successful login yields a `userId` that persists in the
browser so other forms, added later, can read it.

## Scope

In scope:

- `login()` returns a `userId`.
- A reusable `session.js` module that saves, reads, and clears the `userId`.
- The login form saves the `userId` on success.
- Unit tests for `session.js`.

Out of scope: a logout button, analytics or server-side tracking, other forms,
and a real API call (`login()` stays a stub).

## Components

### `session.js` (new, repo root beside `app.js`)

A plain browser script that defines a global `Session` object. No bundler, no
ES modules, matching how `app.js` loads today.

| Function | Behavior |
|----------|----------|
| `Session.setUserId(id)` | Writes `id` to `localStorage` under the key `"userId"`. |
| `Session.getUserId()` | Returns the stored string, or `null` if absent. |
| `Session.clearUserId()` | Removes the key. |

- The storage key is a single constant, `"userId"`.
- Every `localStorage` access is wrapped in try/catch. If storage is
  unavailable (private browsing, quota, disabled), `setUserId` and
  `clearUserId` do nothing and `getUserId` returns `null`. Login never fails
  because storage failed.
- Only the ID is stored. Never a password or token: `localStorage` is readable
  by any script on the page.
- The file ends with
  `if (typeof module !== "undefined") module.exports = Session;` so Node tests
  can load it. The browser ignores this line.

### `app.js` (changed)

- `login(username, password)` keeps its signature. It returns
  `{ success, user, userId }`.
- There is no backend yet, so the stub sets `userId` to `username`. When a real
  API exists, `userId` comes from its response; callers do not change.
- The submit handler calls `Session.setUserId(result.userId)` when
  `result.success` is true, before the existing `console.log`.

### `index.html` (changed)

Adds `<script src="session.js"></script>` immediately before the `app.js`
script tag.

## Data flow

Form submit → `validateForm` → `login(username, password)` →
`{ success: true, user, userId }` → `Session.setUserId(userId)` →
`localStorage["userId"]`. Any later script calls `Session.getUserId()`.

## Error handling

- Validation failure: unchanged, nothing is stored.
- `login()` returns `success: false` (possible once a real API exists): nothing
  is stored and any previous `userId` is left alone.
- Storage throws: swallowed inside `Session`, as above.

## Testing

- Add `"scripts": { "test": "node --test" }` to `package.json`.
- Add `test/session.test.js` using `node:test` and `node:assert`. Before
  requiring `session.js`, it installs an in-memory fake `localStorage` on
  `globalThis`. Cases:
  - `getUserId()` returns `null` before anything is set.
  - `setUserId("u1")` then `getUserId()` returns `"u1"`.
  - `clearUserId()` then `getUserId()` returns `null`.
  - A `localStorage` whose methods throw: `setUserId` and `clearUserId` do
    not throw, and `getUserId` returns `null`.
- Manual check of `app.js` in a browser: submit the form, then confirm
  `localStorage.getItem("userId")` equals the username.

## Decisions

- **`userId` is returned by `login()`, not passed into it.** The only caller is
  the login form, which has no ID before login. Rejected: a third `userId`
  parameter, which today's caller would always leave undefined.
- **Persist in `localStorage`.** It needs no backend and lasts across tabs and
  restarts. Rejected: `sessionStorage`, which forces a fresh login in every
  tab; a server-side session, because no backend is in this repo.
- **Separate `session.js` loaded as a plain script with a global.** It matches
  the current loading style, and other pages reuse it with one script tag.
  Rejected: converting to ES modules, which changes how the whole page loads;
  inlining helpers in `app.js`, which other forms could not reuse.
- **Provide `clearUserId()` but no logout UI.** A future logout control has one
  call to make. Rejected: a logout button now, which is UI nobody asked for.
- **Stub uses `username` as the placeholder `userId`.** It keeps the stub
  deterministic until a real API supplies IDs.
