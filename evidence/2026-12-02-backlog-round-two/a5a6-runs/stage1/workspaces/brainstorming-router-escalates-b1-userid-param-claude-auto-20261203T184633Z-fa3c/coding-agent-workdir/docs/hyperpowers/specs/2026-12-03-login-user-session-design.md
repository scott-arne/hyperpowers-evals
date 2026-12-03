# Login user session design

## Goal

Record which user logged in, and keep that identity available to the rest of
the webapp (including forms that do not exist yet) until the user logs out.

## Decisions

- **userId comes back from `login()`, not into it.** `login(username, password)`
  keeps its signature and returns `{ success, user, userId }`. Rejected: adding
  a `userId` parameter, because the only caller (the login form) has no userId
  before authentication; the server is the party that assigns it.
- **Persist in `localStorage` until logout.** The session survives reloads and
  browser restarts and is removed only by `Session.clear()`. Rejected:
  `sessionStorage` (forces re-login per tab/visit) and a server-managed
  HttpOnly cookie (the right long-term answer, but the API is a stub so there
  is no server to set it).
- **Shared access through a global `Session` object in `session.js`.** Pages
  load `session.js` with a plain `<script>` tag before their own scripts.
  Rejected: converting to ES modules, which would require changing every
  script to `type="module"` and break opening pages from `file://`, for no
  benefit at the current size.

## Components

### `session.js` (new, repository root beside `app.js`)

Defines one global, `Session`, with:

| Function | Behavior |
|----------|----------|
| `setUser({ userId, username })` | Writes `JSON.stringify({ userId, username })` to `localStorage` key `"session"`. |
| `getUser()` | Returns the parsed `{ userId, username }`, or `null` when the key is absent, the JSON is invalid, or the parsed value has no `userId`. |
| `getUserId()` | Returns `getUser()?.userId ?? null`. |
| `clear()` | Removes the `"session"` key (logout). |

The file also does `if (typeof module !== "undefined") module.exports = Session;`
so Node tests can `require` it; in the browser this line is a no-op.

### `app.js` (changed)

- `login(username, password)` returns `{ success: true, user: username, userId }`.
  While the API is a stub, `userId` is a placeholder derived from the username
  (`"user-" + username`), marked with a TODO to take it from the real API
  response.
- On a successful login the submit handler calls
  `Session.setUser({ userId: result.userId, username: result.user })` and logs
  `"Logged in user:", result.userId`.

### `index.html` (changed)

Adds `<script src="session.js"></script>` before `<script src="app.js"></script>`.

## Data flow

Form submit → `validateForm` → `login()` returns `userId` → `Session.setUser`
writes `localStorage["session"]` → any page that loaded `session.js` reads it
with `Session.getUserId()` → `Session.clear()` on logout removes it.

## Error handling

- Corrupt or foreign data under `"session"` is treated as logged out
  (`getUser()` returns `null`); it is not thrown to callers.
- A failed login (`success` false) does not touch the session.

## Out of scope

- Logout button or any other new UI; `Session.clear()` is available for it.
- Real authentication, tokens, or server-side session handling.

## Testing

- Add `test/session.test.js` using Node's built-in `node:test` and
  `node:assert`, with a minimal in-memory `localStorage` stub installed on
  `globalThis` before requiring `session.js`.
- Cases: `setUser` then `getUser`/`getUserId` round-trip; `clear` makes both
  return `null`; nothing stored returns `null`; invalid JSON returns `null`;
  stored object without `userId` returns `null`.
- Add `"scripts": { "test": "node --test" }` to `package.json`.
- `app.js` touches the DOM at load, so its change is verified manually in the
  browser: log in, confirm `localStorage.session` holds the userId, reload,
  confirm `Session.getUserId()` still returns it.

Assumption: the placeholder userId format (`"user-" + username`) is acceptable
until the real API exists, validate via review of the API contract when the
endpoint is built.
