# Login userId and Session Design

## Goal

Record which user logged in. After a successful login the app saves the
user's ID, keeps it until logout, and exposes it to any part of the app,
including forms that don't exist yet.

## Decisions

- **The userId comes from the login API response.** `login()` reads
  `userId` from the server's response. Rejected: a `userId` argument to
  `login()` (the browser has no ID before login, and nothing in the app
  could supply one), an ID generated in the browser (identifies a browser,
  not a person), a form field (users can type anything), and reusing the
  username (breaks if usernames change or repeat).
- **A shared `session.js` module owns the stored ID.** It is the only code
  that touches storage. Rejected: having `login()` write to localStorage
  and each form read it directly, which spreads the storage key and logic
  across every form.
- **The ID lasts until logout, in localStorage.** Rejected: sessionStorage
  (users would log in again in every tab) and memory only (lost on
  refresh).
- **`login()` keeps its `(username, password)` arguments and becomes
  async.** It returns a Promise of `{ success: true, userId }` or
  `{ success: false, error }`.
- **Unit tests use Node's built-in runner (`node --test`).** No
  dependencies. Linting and end-to-end tests are out of scope.

## Architecture

```
index.html
  ├── session.js   (new: owns the stored userId)
  └── app.js       (login, logout, form handler; uses session.js)
```

`index.html` loads `session.js` before `app.js`. Both files stay plain
browser scripts with no bundler. So that Node tests can load them, each
file ends with `if (typeof module !== "undefined") module.exports = {...}`,
and `app.js` attaches its form handler only when `document` exists.

## Components

### session.js

| Function | Behavior |
|---|---|
| `setUserId(id)` | Stores `id` under the localStorage key `userId`. |
| `getUserId()` | Returns the stored ID, or `null` if none. |
| `clearSession()` | Removes the stored ID. |
| `isLoggedIn()` | Returns `getUserId() !== null`. |

If localStorage throws (for example, private browsing that blocks writes),
`session.js` keeps the ID in a module-level variable instead. Login still
works for that page load, but the ID won't survive a refresh.

### app.js

- `async login(username, password)`: POSTs `{ username, password }` as
  JSON to `API_ENDPOINT`. On a 2xx response whose JSON has a non-empty
  `userId`, it calls `setUserId(userId)` and returns
  `{ success: true, userId }`. Anything else returns
  `{ success: false, error }` and stores nothing.
- `logout()`: calls `clearSession()`. No logout button in this change.
- Form submit handler: awaits `login()`, disables the submit button while
  the request is in flight, and logs the result. Failures go to
  `console.error`, as validation errors already do.

### Stub until the API exists

There is no real API yet, so `login()` takes its request function from a
`loginRequest` variable that defaults to a stub. The stub resolves to
`{ ok: true, json: () => ({ userId: "stub-<username>" }) }`. Swapping in
`fetch` later is a one-line change. Tests replace `loginRequest` with
their own fakes.

Assumption: the real API responds with JSON `{ "userId": "<string>" }` on
success, validate via the API's documentation or its owner before
replacing the stub with `fetch`.

## Error handling

| Case | Result |
|---|---|
| Network error (request rejects) | `{ success: false, error: <message> }`, nothing stored |
| Non-2xx response | `{ success: false, error: "Login failed (<status>)" }`, nothing stored |
| 2xx without a `userId`, or an empty one | `{ success: false, error: "Missing userId in response" }`, nothing stored |
| localStorage throws | In-memory fallback, as described above |
| Double submit | Button disabled until `login()` settles |

## Testing

`package.json` gets `"scripts": { "test": "node --test" }`. Tests live in
`test/` and use a fake localStorage object installed on `globalThis`.

- `test/session.test.js`: set, get, clear and `isLoggedIn` round trip;
  `getUserId()` returns `null` when empty; the in-memory fallback when
  localStorage throws.
- `test/login.test.js`: success stores and returns the ID; a non-2xx
  response, a rejected request and a missing `userId` each return
  `success: false` and store nothing; `logout()` clears the stored ID.

## Out of scope

- Server-side tracking or an audit log of logins
- A logout button and on-screen error messages
- Linting, formatting and end-to-end tests
- Auth tokens or cookies
