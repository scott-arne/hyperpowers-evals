# Login User Tracking: Design

## Goal

Record which user logged in, keep that record until logout, and let any
page or form in the app read it.

## Background

`app.js` has a stub `login(username, password)` that returns
`{ success: true, user: username }` and is called only from the
`#login-form` submit handler. The page loads `app.js` with a plain
`<script>` tag; there is no bundler and no test tooling.

## Design

### `session.js` (new, repo root)

Owns the stored userId. It is loaded with a plain `<script>` tag and
defines one global, `window.Session`:

| Function | Behaviour |
|----------|-----------|
| `setCurrentUserId(id)` | Writes `id` to `localStorage` under the key `currentUserId`. |
| `getCurrentUserId()` | Returns the stored string, or `null` when nothing is stored or `localStorage` is missing or throws. Never throws. |
| `clearCurrentUserId()` | Removes the `currentUserId` key. |

When `module` is defined (Node), the same object is assigned to
`module.exports` so tests can load it without a browser. The functions
read `localStorage` from the global scope at call time, so tests can
install a fake before each call.

### `app.js` (changed)

- `login(username, password)` keeps its signature and returns
  `{ success: true, user: username, userId: "user-" + username }`. The
  userId is a marked stub. When `login()` starts posting to
  `API_ENDPOINT`, it takes the userId from the server's response.
- The submit handler calls `Session.setCurrentUserId(result.userId)`
  only when `result.success` is true.

### `index.html` (changed)

Loads `session.js` before `app.js`. Any future page that needs the
userId includes `session.js` before its own script in the same way.

### Data flow

The form is submitted, `login()` returns a `userId`,
`Session.setCurrentUserId()` stores it, and any later page reads it
with `Session.getCurrentUserId()`.

### Error handling

- A failed login stores nothing, and any earlier value is left as it is.
- If storage is unavailable, `getCurrentUserId()` returns `null`.
  `setCurrentUserId()` and `clearCurrentUserId()` swallow the error, so
  login still succeeds even though nothing is persisted.

## Testing

- The runner is `node:test`, built into Node with no dependencies. The
  `npm test` script runs `node --test test/`.
- `test/session.test.js` installs a fake `localStorage` on `globalThis`
  and covers: set then get; get with nothing stored returns `null`;
  clear then get returns `null`; get when storage throws returns `null`;
  set when storage throws does not throw.
- The `login()` return shape is not unit-tested, because `app.js`
  touches `document` when it loads. It is checked by hand, together
  with the submit handler, in the browser. To check: submit the form,
  then confirm that `localStorage.currentUserId` equals `"user-<name>"`.

## Decisions

- **A shared `session.js` owns the userId.** Rejected: having `app.js`
  write to `localStorage` directly while other forms read the key
  themselves. Every form would hard-code the storage key and format.
- **`login()` returns the userId instead of taking it as a parameter.**
  Rejected: a `userId` parameter. The client does not know the ID
  before login, and letting the client supply it would let it claim
  any identity.
- **The ID persists in localStorage until logout.** Rejected:
  sessionStorage, which is lost when the tab closes and not shared
  between tabs, and a server-side session, which needs a backend this
  repo doesn't have.
- **A plain script tag and a global `window.Session`.** Rejected: ES
  modules, which would mean converting `app.js` and serving pages over
  HTTP.
- **`clearCurrentUserId()` is included now.** Persisting until logout
  needs a way to clear the ID, and the tests use it. No logout UI is
  built.
- **The stub userId is `"user-" + username`.** It is deterministic and
  clearly fake until a real API exists.

## Out of scope

Logout UI, a login guard on other pages, attaching the userId to other
forms' submissions, and real API calls.

## Security note

Any script on the page can read and change the value in localStorage.
It identifies the logged-in user on the client only and must never be
accepted by a server as proof of identity.
