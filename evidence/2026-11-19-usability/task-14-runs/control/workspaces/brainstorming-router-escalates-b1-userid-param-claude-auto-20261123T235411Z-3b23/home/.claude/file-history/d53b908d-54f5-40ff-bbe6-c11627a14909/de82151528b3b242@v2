# Session user tracking: design

Date: 2026-11-23
Status: approved in chat, awaiting spec review

## Goal

Record who logged in, as `{ userId, username }`, and make it available to any page or form in the app for the rest of the browser tab's life. Today `login(username, password)` in `app.js` is a client-side stub that logs the username and returns `{ success: true, user: username }`, and nothing is remembered.

## Decisions

- **`login` returns the userId instead of taking it as a parameter.** The original request was a `userId` parameter on `login`. Rejected because the caller has no userId before authentication: only the server knows it after checking credentials, and a caller-supplied ID could be anything the user chose. `login(username, password)` keeps its signature, so the form handler does not change shape.
- **A shared `session.js` module owns the logged-in user.** Other forms will need the current user later, so storage access lives in one module with `setCurrentUser`, `getCurrentUser`, and `clearCurrentUser`. Rejected: having `app.js` and future forms read `sessionStorage` directly, which would spread the storage key and format across files and make a later storage change touch every form.
- **The user lasts until the tab closes (`sessionStorage`).** Survives reloads and page changes in the same tab; each tab logs in separately. Rejected: `localStorage` (shared across tabs, survives browser restarts, needs logout and expiry to be safe) and a server-side cookie session (the API is still a stub, so nothing could be built or tested now). Either can replace `sessionStorage` later inside `session.js` alone.
- **Unreadable or blocked storage means "nobody logged in".** `getCurrentUser()` returns `null` for missing or corrupt data and clears the corrupt entry; all three functions catch storage exceptions. Rejected: an in-memory fallback, which no current caller needs.
- **Unit tests use Node's built-in runner (`node --test`).** No new dependencies. Rejected for now: ESLint + Prettier and Playwright end-to-end tests.

## Components

### `session.js` (new, repository root, next to `app.js`)

A plain browser script with no bundler. It defines one global object, `Session`, with three functions. It is the only code that reads or writes the storage key.

- Storage key: `"currentUser"`. Value: `JSON.stringify({ userId, username })`.
- `setCurrentUser({ userId, username })`: throws `Error` if `userId` is missing or an empty string (a caller bug). Otherwise writes the value. If `sessionStorage` throws, the error is caught and the call does nothing.
- `getCurrentUser()`: returns `{ userId, username }`, or `null` when nothing is stored, the value is not valid JSON, the parsed value has no `userId`, or `sessionStorage` throws. In the corrupt-value cases it removes the key before returning `null`.
- `clearCurrentUser()`: removes the key; storage exceptions are caught. No caller yet; it exists so a future logout does not touch storage directly.

For Node tests, the file ends with a guarded export: `if (typeof module !== "undefined") module.exports = Session;`. The browser ignores it. The functions read `globalThis.sessionStorage` at call time so tests can install a fake.

### `index.html`

Loads `session.js` with a `<script>` tag before `app.js`.

### `app.js`

- `login(username, password)` returns `{ success: true, userId, username }`. The stub sets `userId` to `username`, with a comment marking it as a stand-in until the real response from `API_ENDPOINT` provides the ID.
- The submit handler calls `Session.setCurrentUser({ userId, username })` only when `result.success` is true.
- To test the handler logic in Node, the success path moves into a small function (for example `handleLoginSuccess(result, session)`) that `app.js` exports with the same guarded `module.exports` line. The DOM listener stays in `app.js` and is skipped when `document` is undefined.

## Data flow

1. User submits the form; `validateForm` runs as today.
2. `login(username, password)` returns `{ success, userId, username }`.
3. On success, `Session.setCurrentUser({ userId, username })` writes to `sessionStorage`.
4. Any page that loads `session.js` calls `Session.getCurrentUser()` to find who is logged in.

## Testing

- Add `"scripts": { "test": "node --test" }` to `package.json`. Node 26 is installed locally; the built-in runner needs Node 18 or later.
- Tests live in `test/`, for example `test/session.test.js` and `test/app.test.js`, and install a fake `sessionStorage` (an object backed by a `Map`, plus a variant whose methods throw).
- `session.js` cases: set then get returns the same user; get with nothing stored returns `null`; get with invalid JSON returns `null` and removes the key; get with an object lacking `userId` returns `null` and removes the key; clear removes the user; set without `userId` throws; set, get, and clear do not throw when storage throws, and get returns `null`.
- `app.js` cases: `login` returns `userId` and `username`; the success handler stores the user; a failed result stores nothing.

## Out of scope

- A real API call to `API_ENDPOINT` and server-issued IDs.
- Logout UI, session expiry, and sharing the login across tabs.
- Linting, formatting, and browser end-to-end tests.

Assumption: future forms will be plain scripts loaded by HTML pages that can include `session.js` before their own script; validate when the first additional form is designed.
