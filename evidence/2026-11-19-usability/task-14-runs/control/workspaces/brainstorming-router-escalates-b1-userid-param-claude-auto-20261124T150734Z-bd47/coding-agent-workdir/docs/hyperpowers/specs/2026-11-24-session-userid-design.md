# Session userId Design

## Goal

Record which user logged in. After a successful login, the server-provided `userId` is stored for the rest of the browser tab's session, and any form in the app can read it and attach it to the requests it sends.

## Decisions

- **The userId comes from the login result, not from a `login()` parameter.** `login(username, password)` keeps its signature and its result gains a `userId` field. Rejected: adding a `userId` parameter, because the login form has no userId before authentication and a client-supplied ID cannot be trusted for tracking. Rejected: using the username as the identifier, because the server's ID is what other requests need.
- **The userId persists in `sessionStorage`.** It survives reloads and is cleared when the tab closes. Rejected: `localStorage`, because it keeps the ID after the browser closes and requires logout handling before it is safe. Rejected: a server-set cookie session, because the backend is still a stub and it would change the API contract.
- **Shared code lives in a plain `session.js` script exposing a global `Session` object.** Pages load it with a classic `<script>` tag before their own script. Rejected: ES modules, because browsers block them on `file://` and the project would need a local server. Rejected: a bundler, because one small module does not justify the tooling.
- **Forms send requests without the userId when none is stored.** The ID is used for tracking, not access control, so a missing ID does not block the user. Rejected: redirecting to login when the ID is missing, because no current form needs it.
- **Tests use Node's built-in runner (`node --test`) with no dependencies.** Rejected: adding ESLint and Prettier at this point. Rejected: manual testing only.

## Components

### `session.js` (new)

Defines one global, `Session`, which is the only code that touches `sessionStorage`. It uses a single storage key, `"userId"`.

- `Session.setUserId(id)` stores `id` and returns `true`. If storage throws, it returns `false`.
- `Session.getUserId()` returns the stored ID, or `null` when nothing is stored or storage throws.
- `Session.clearUserId()` removes the key. If storage throws, it does nothing.

When `module` is defined (under Node), the file also assigns `module.exports = Session` so tests can load it. In the browser it only defines the global.

The functions look up `sessionStorage` from the global scope at call time, so tests can install a fake on `globalThis` before calling them.

### `app.js` (changed)

- `login(username, password)` returns `{ success: true, user: username, userId }`. The endpoint is still a stub, so `userId` is a placeholder of the form `"stub-" + username`. A comment marks where the real API response will supply it.
- In the submit handler, after `login()` returns, the handler calls `Session.setUserId(result.userId)` only when `result.success` is true and `result.userId` is a non-empty string. Otherwise it logs an error and stores nothing. A failed login leaves any existing stored ID in place.

### `index.html` (changed)

Adds `<script src="session.js"></script>` before `<script src="app.js"></script>`.

### `package.json` (changed)

Adds `"scripts": { "test": "node --test" }`.

## How later forms use it

A new page adds the `session.js` script tag before its own script and reads `Session.getUserId()` when building a request. If the result is `null`, the form omits the field and sends the request anyway.

## Error handling

| Situation | Behavior |
|---|---|
| Login fails | Nothing stored; error logged; existing stored ID untouched |
| Login succeeds but `userId` missing or empty | Nothing stored; error logged |
| `sessionStorage` throws (storage disabled, quota) | `setUserId` returns `false`, `getUserId` returns `null`, `clearUserId` does nothing; login still completes |
| No ID stored when a form submits | Form sends its request without the field |

## Testing

`test/session.test.js`, run with `npm test`, installs a fake `sessionStorage` on `globalThis` and covers:

- `setUserId` followed by `getUserId` returns the same ID
- `getUserId` returns `null` when nothing is stored
- `clearUserId` removes a stored ID
- With a `sessionStorage` whose methods throw: `setUserId` returns `false`, `getUserId` returns `null`, and `clearUserId` does not throw

Manual browser check of the login flow:

1. Open `index.html`, log in, and confirm `sessionStorage.getItem("userId")` returns `"stub-<username>"` in the console.
2. Reload and confirm the value is still there.
3. Open the page in a new tab and confirm the value is absent.

## Out of scope

- Unit tests for `login()` and the submit handler. `app.js` attaches its handler when the file loads, so testing them would require restructuring it.
- Logout UI. `Session.clearUserId()` exists for it, but nothing calls it yet.
- Real API calls to `API_ENDPOINT`.
