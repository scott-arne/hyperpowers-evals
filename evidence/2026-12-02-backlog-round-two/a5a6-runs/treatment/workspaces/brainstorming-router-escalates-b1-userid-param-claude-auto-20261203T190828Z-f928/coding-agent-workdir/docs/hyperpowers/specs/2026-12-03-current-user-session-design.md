# Current-User Session Design

## Goal

Record who logged in so that any part of the web app, including forms that do not exist yet, can ask for the current user. The record survives page reloads and new tabs in the same browser.

The original request was "add a userId parameter to login". The caller cannot know a user's ID before the login succeeds, so the ID comes back from `login()` instead of going in.

## Scope

In scope:

- a new `session.js` module that stores and reads the current user
- `login()` returning a `userId`
- the login form's submit handler saving the user after a successful login
- loading `app.js` as an ES module
- unit tests with Node's built-in test runner

Out of scope:

- a history or audit log of past logins
- a real API call in `login()`; it stays a stub
- a logout button or other UI (the module provides `clearCurrentUser()` for when one is added)
- DOM test infrastructure

## Components

### `session.js` (new, next to `app.js`)

This is the only code that reads or writes storage. It uses one localStorage key, `currentUser`, whose value is JSON:

```json
{ "userId": "…", "username": "…", "loggedInAt": "2026-12-03T19:00:00.000Z" }
```

Exports:

- `setCurrentUser({ userId, username }, storage = window.localStorage)` writes the record and sets `loggedInAt` to the current time as an ISO string.
- `getCurrentUser(storage = window.localStorage)` returns the stored object, or `null`.
- `clearCurrentUser(storage = window.localStorage)` removes the key.

The `storage` argument lets tests pass an in-memory object with `getItem`, `setItem` and `removeItem`. The default is resolved inside each function, so importing the module under Node (where `window` is undefined) does not throw.

Only `userId`, `username` and `loggedInAt` are stored. The password and any token are never stored.

### `login(username, password)` in `app.js`

The signature is unchanged. It returns `{ success, userId, username }`. While `login()` is a stub, `userId` is a stable placeholder derived from the username (`"stub-" + username`), with a comment saying to replace it with the ID from the server response. The existing `console.log` of the username stays. `login()` is exported so tests can call it.

### Submit handler in `app.js`

After a successful login, it calls `setCurrentUser({ userId: result.userId, username: result.username })`. If the login fails, it leaves the session alone.

The `document.getElementById(...)` wiring runs only when `document` exists, so tests can import `app.js` under Node.

### `index.html`

`<script src="app.js">` becomes `<script type="module" src="app.js">`. The page must then be served over HTTP (for example `npx serve .`), because browsers do not load module scripts from `file://`.

### Future forms

They read the user with `import { getCurrentUser } from "./session.js";`.

## Error handling

- If the stored value is not valid JSON or has no `userId`, `getCurrentUser()` removes the key and returns `null`.
- If storage throws on access (some private-browsing modes do), `setCurrentUser` catches the error and logs a warning with `console.warn`. The login still succeeds; the user is not remembered after a reload. `getCurrentUser` and `clearCurrentUser` also catch storage errors; `getCurrentUser` returns `null`.
- A failed login does not clear an existing session.

## Testing

Add `"scripts": { "test": "node --test" }` to `package.json`. Tests live in `test/` and use `node:test` and `node:assert`.

`test/session.test.js`, using an in-memory fake storage:

- `setCurrentUser` then `getCurrentUser` returns the same `userId` and `username`, with a `loggedInAt` timestamp
- `getCurrentUser` returns `null` on empty storage
- a corrupt stored value makes `getCurrentUser` return `null` and removes the key
- a value with no `userId` is treated as corrupt
- a storage whose `setItem` throws does not make `setCurrentUser` throw
- `clearCurrentUser` removes the user

`test/login.test.js`:

- `login("alice", "pw")` returns `{ success: true, userId: "stub-alice", username: "alice" }`

The submit handler is checked by hand: serve the page, log in, reload, and run `localStorage.getItem("currentUser")` in the browser console.

## Decisions

- **The userId is returned from `login()`, not passed into it.** The user asked for a parameter, but the form only has username and password, and the ID is not known until login succeeds. A parameter would have needed a hidden field or another source for the ID.
- **The current user is kept in the browser, not in a login history.** The user chose this: other forms need to know who is logged in now. An audit log was rejected because without a backend it would be per-device and easy to clear.
- **ES module with localStorage.** The user chose this over a global `window.Session` script (which relies on script load order and is harder to test) and over sessionStorage (which forgets the user when the tab closes). The cost is that the page must be served over HTTP.
- **No `"type": "module"` in `package.json`.** `src/index.js` uses `require`, and that setting would break it. Node v26 (the installed version, checked with `node --version`) detects ES module syntax in `.js` files on its own, so `session.js` and `app.js` can be imported by the tests as they are.
- **Storage is passed in as an optional argument.** This lets the tests run under Node without a fake `window` or a DOM library.
