# Login session: persist the logged-in userId

## Goal

Record who logged in, keep that identity until logout, and make it readable
from anywhere in the browser app so future forms can use it.

## Context

- `app.js` holds a stub `login(username, password)` called only by the login
  form's submit handler. The form has no userId; nothing in the app knows one
  before login.
- `index.html` loads `app.js` as a classic script. There is no browser module
  system, no tracking code, and no test setup.
- `src/` is a separate CommonJS Node entry point and is out of scope.

## Design

### `session.js` (new, ES module, repo root)

The only code that touches identity storage.

- `setUserId(id)` writes `id` to storage key `app.userId`.
- `getUserId()` returns the stored id, or `null` when absent.
- `clearUserId()` removes the key.
- `logout()` calls `clearUserId()`; it is the single entry point future UI
  uses to end a session.
- Storage is injectable: the module exports `createSession(storage)` returning
  the four functions above, and the named exports are bound to
  `createSession(globalThis.localStorage)`. Tests pass an in-memory fake.

### `app.js` changes

- `login(username, password)` keeps its signature and returns
  `{ success, userId }`. Until a real API exists, the stub derives a userId
  (e.g. `crypto.randomUUID()`).
- The submit handler imports `setUserId` / `clearUserId` from `./session.js`.
  On `success && userId` it calls `setUserId(result.userId)`; otherwise it
  calls `clearUserId()`.

### `index.html` change

- `<script src="app.js">` becomes `<script type="module" src="app.js">`.

### Consumers

Future forms read identity with
`import { getUserId } from "./session.js"`.

## Error handling

- Failed login, or a success without a userId: nothing is stored and any
  previous id is cleared.
- Storage unavailable or throwing (private mode, blocked storage, quota):
  `session.js` catches it; `getUserId()` returns `null`, `setUserId` and
  `clearUserId` log a `console.warn` and return. The login form keeps working.

## Testing

- Runner: Node's built-in `node:test`; add `"test": "node --test"` to
  `package.json`. No new dependencies. Node 26 runs ES-module syntax in `.js`
  files directly.
- `test/session.test.js`, against an in-memory fake storage:
  set then get; get when empty returns `null`; clear; logout; storage whose
  methods throw does not throw out of the module and `getUserId()` returns
  `null`.
- Implementation follows TDD.
- The DOM submit handler is verified manually in a browser (log in, reload,
  confirm `localStorage["app.userId"]` is set); no automated DOM tests.

## Out of scope

Logout button or other UI, live login-state notifications, server-side
sessions or cookies, changes to `src/`.

## Decisions

- **userId is an output of login, not an input.** The original request was a
  `userId` parameter on `login`; rejected because the only caller (the login
  form) has no userId before authenticating, so the parameter would always be
  undefined.
- **Persist in localStorage until explicit logout.** Chosen over
  sessionStorage (lost on tab close, not shared across tabs) and a server
  HTTP-only cookie (needs a real backend; the API is a stub).
- **Dedicated `session.js` module.** Chosen over a `window.currentUserId`
  global (any script can overwrite it, hard to test) and a subscribable store
  (listener machinery nobody needs yet).
- **`node:test` with injected fake storage.** Chosen over jsdom/Playwright to
  avoid dependencies; the DOM wiring is small and checked by hand.
