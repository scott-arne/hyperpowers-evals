# Login userId and tab session

## Goal

After a successful login, record which user logged in and make their id
available to any script in the app for the rest of the browser tab's life.
Future forms will read it. The page's visible UI does not change.

## Current state

- `app.js` defines `login(username, password)`, a stub that returns
  `{ success: true, user: username }`, and a submit handler on
  `#login-form` that calls it.
- `index.html` loads `app.js` with a plain `<script>` tag. There is no
  module system, build step, or test runner.

## Design

### `session.js` (new, repo root)

Loaded as a plain script. Defines one global object, `Session`, with:

| Function | Behaviour |
|---|---|
| `setCurrentUserId(id)` | Stores `id` as a string under the `sessionStorage` key `currentUserId`. |
| `getCurrentUserId()` | Returns the stored id, or `null` if none is stored. |
| `clearCurrentUser()` | Removes the stored id. Afterwards `getCurrentUserId()` returns `null`. |

**Storage fallback:** when the file loads, `Session` checks whether `sessionStorage` works
by writing and removing a probe key inside `try/catch`. If that throws, or
`sessionStorage` is undefined, `Session` keeps the id in a module-private
variable for the life of the page instead. No function ever throws because
storage is unavailable.

**Testability:** the file builds `Session` with a factory,
`createSession(storage)`, where `storage` is a `sessionStorage`-shaped object
or `undefined`. In the browser, the file assigns
`globalThis.Session = createSession(globalThis.sessionStorage)`. When
`module` is defined (Node), it also sets `module.exports = { createSession }`
so tests can pass in a fake storage. The browser ignores the export branch.

### `login()` in `app.js`

- Parameters stay `(username, password)`.
- Returns `{ success: true, user: username, userId }`.
- Until a real API exists, `userId` is `"user-" + username`. A comment
  marks this as standing in for the id the API at `API_ENDPOINT` will return.
- `login` does not touch `Session`. Storing is the caller's job, so `login`
  stays a pure function that can be tested on its own.
- To make `login` testable under Node, the DOM wiring is wrapped in
  `if (typeof document !== "undefined")`, and when `module` is defined the
  file sets `module.exports = { login, validateForm }`.

### Submit handler in `app.js`

- When `result.success` is true, calls `Session.setCurrentUserId(result.userId)`
  and then logs the result as it does now.
- When login fails, it does not change the stored id.

### `index.html`

- Adds `<script src="session.js"></script>` immediately before
  `<script src="app.js"></script>`.

## Testing

- Add `"scripts": { "test": "node --test" }` to `package.json`, using Node's
  built-in `node:test` and `node:assert`. No new dependencies.
- `test/session.test.js`, using `createSession` with an in-memory fake
  storage:
  - get returns `null` before anything is set
  - set then get returns the id
  - clear then get returns `null`
  - a storage whose `setItem` throws falls back to memory: set then get
    still returns the id and nothing throws
  - `createSession(undefined)` behaves like the fallback
- `test/login.test.js`: `login("alice", "pw")` returns
  `{ success: true, user: "alice", userId: "user-alice" }`.
- Manual browser check: submit the form, then
  `Session.getCurrentUserId()` in the console returns `"user-<username>"`.
  It still does after a reload, and returns `null` in a new tab.

`node --test` needs Node 18+. The local Node is v26.

## Out of scope

- A logout button or any other UI change.
- Guarding other forms against a missing userId.
- A real network call to `API_ENDPOINT`.

## Decisions

- **userId is returned by `login`, not passed in.** The request asked for a
  `userId` parameter. That was rejected because nothing on the page knows the
  id before login, and an id the client supplies about itself can't be
  trusted for tracking. The server (stubbed for now) decides who logged in.
- **`sessionStorage`, not `localStorage` or memory only.** The id survives
  reloads and navigation within a tab and clears when the tab closes.
  `localStorage` was rejected because on a shared machine the id would
  outlive the session. Memory only was rejected because other pages could
  not read it.
- **A separate `session.js` exposing a single global.** Helpers inside `app.js` were
  rejected because every future form would then depend on the login
  script. ES modules were rejected because they change how every script
  loads, which is more than this task needs.
- **`clearCurrentUser()` with no UI.** It gives a future logout a way in
  without changing the page. Leaving out clearing entirely was rejected
  because stale ids could never be removed.
- **The stand-in id is derived from the username.** It is the same every
  time for the same user, which suits tracking. A random id was rejected
  because the same user would get a different id at each login.
- **Storing happens in the submit handler, not inside `login`.** This
  keeps `login` pure and testable without storage.
- **`node:test` for unit tests.** It needs no dependencies, and the repo has
  none today. Jest and similar frameworks were rejected as more setup than
  two small test files need.
