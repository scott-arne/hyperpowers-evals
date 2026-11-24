# Current User Session — Design

## Goal

Know who is logged in. After a successful login, the current user's `userId`
is kept across page loads until logout, and any form or page in the app can
read it.

Out of scope: a server-side login history or audit log, a logout button,
and expiring sessions.

## Decisions

- **Return userId from login, don't pass it in.** `login(username, password)`
  keeps its signature and returns `{ success, userId, username }`. The original
  idea was to add a `userId` parameter. It was rejected because the caller (the
  login form) has no `userId` before logging in, and a value the browser
  supplies can be faked, so it can't tell you who really logged in.
- **Client-side session, not an audit log.** "Track who logged in" here means
  the current user's session, readable by other forms. A server-side record of
  every login was rejected for now: the repo has no backend, and it wasn't
  what was needed.
- **localStorage, kept until logout.** The session survives closing the
  browser and ends only when `Session.clear()` is called. sessionStorage (lost
  when the tab closes) and a fixed expiry time were both rejected: the first
  doesn't persist the way the user wants, and the second adds settings and
  logic nobody asked for.
- **A standalone `session.js` loaded as a plain script exposing a global
  `Session`.** ES modules were rejected because every script would need
  `type="module"` and the app would have to be served over HTTP. Putting the
  code inside `app.js` was rejected because other forms couldn't reuse it
  without also loading the login form handler.

## Architecture

```
index.html
  <script src="session.js">   → defines window.Session (no dependencies)
  <script src="app.js">       → login form; calls Session.setCurrentUser on success
future forms
  <script src="session.js">   → read Session.getCurrentUser()
```

### `session.js` (new, repo root next to `app.js`)

Storage key: `"currentUser"`. Stored value: JSON
`{ "userId": string, "username": string, "loggedInAt": ISO-8601 string }`.

| Function | Behaviour |
|---|---|
| `Session.setCurrentUser({ userId, username })` | Writes `{ userId, username, loggedInAt: new Date().toISOString() }`. Throws `TypeError` if `userId` is missing or empty, so a session is never saved without an ID. |
| `Session.getCurrentUser()` | Returns the stored object, or `null` if nothing is stored. If the stored value isn't valid JSON or has no `userId`, it removes the key and returns `null`. It never throws. |
| `Session.clear()` | Removes the key. Calling it with nothing stored does nothing. |

To make it testable, the module is a factory, `createSession(storage)`.
In a browser it is called as `window.Session = createSession(window.localStorage)`.
Under Node it is exported (`module.exports = { createSession }`, guarded by
`typeof module !== "undefined"`), so tests can pass in a fake in-memory storage.

### `app.js` (changed)

- `login(username, password)` returns `{ success: true, userId, username }`.
  The stub has no real server, so it returns a placeholder `userId`
  (`"stub-" + username`) with a `// STUB:` comment. The placeholder is
  replaced by the ID from the response once `API_ENDPOINT` is called for real.
- The submit handler calls
  `Session.setCurrentUser({ userId: result.userId, username: result.username })`
  only when `result.success` is true.

### `index.html` (changed)

Add `<script src="session.js"></script>` before `app.js`.

## Error handling

- Corrupt or partial stored data: cleared, and `getCurrentUser()` returns
  `null`, so a reader just sees "not logged in".
- localStorage unavailable or full (private mode, quota): `setCurrentUser`
  lets the storage error propagate. The submit handler catches it and logs
  `console.error`, so the login result itself is unaffected.
- A failed login saves nothing.

## Testing

- Add Node's built-in runner: `"scripts": { "test": "node --test" }` in
  `package.json`, with no dependencies.
- `test/session.test.js` uses an in-memory fake storage and covers:
  set then get; get with nothing stored → `null`; clear; clear when empty;
  corrupt JSON → `null` and the key removed; stored object missing
  `userId` → `null`; `setCurrentUser` without a `userId` throws; `loggedInAt`
  is a valid ISO timestamp.
- The `app.js` wiring is checked by hand in the browser (log in, reload, run
  `Session.getCurrentUser()` in the console), since the repo has no DOM test
  setup.

Assumption: the real auth API will return a stable user identifier in its
login response, validate via the API contract when `API_ENDPOINT` is wired up.
