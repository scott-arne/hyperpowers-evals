# Login user tracking — design

## Goal

Know who logged in. The server records each login. The client gets the user's ID back from the login response and keeps it for the session, so the rest of the app can tell who is logged in right now.

## Decisions

- **The ID comes from the server, not from a `login` parameter.** `login(username, password)` keeps its signature, and the client reads `userId` from the login response. Rejected: adding `login(username, password, userId)`. The browser can't know the ID before the credentials are checked, and anyone could pass in someone else's ID from the dev console, so any tracking built on it would be unreliable. Rejected: a client-side tracking event. Ad blockers can drop it, so it doesn't make a dependable record of logins.
- **The backend records the login.** The audit record is written by the system that checks the password. This repo contains no backend, so that work is out of scope here.
- **`login` makes a real POST and becomes async.** It replaces the stub with a `fetch` POST to `API_ENDPOINT` and returns a Promise. Rejected: keeping the stub. A stub can only invent a `userId`, and an invented ID would make the tracking meaningless.
- **The current user is stored in `sessionStorage`.** The record lives under the `currentUser` key as JSON and is cleared when the tab closes. Rejected: `localStorage`, which keeps the user across browser restarts when nobody has asked for that.
- **Tests use `node:test`.** The built-in runner adds no dependencies. Rejected: Jest or Vitest, which are extra dependencies the repo doesn't need for a handful of tests.

## Login flow (`app.js`)

- `async function login(username, password)` sends `POST API_ENDPOINT` with a JSON body `{ username, password }`.
- Success: the HTTP status is 2xx and the body contains a non-empty `userId`. `login` then stores `{ userId, username }` and returns `{ success: true, userId, username }`.
- Failure: a non-2xx status, a network error, a body that isn't JSON, or a missing `userId`. `login` then removes `currentUser` and returns `{ success: false, error }`, where `error` is a short message.
- The submit handler awaits `login` and logs the result as it does today.
- Assumption: the login response body includes `userId` (and may include `username`; the client falls back to the submitted username if it doesn't). Validate via confirmation from the backend owner before merging.

## Session state

- Key: `currentUser`. Value: `JSON.stringify({ userId, username })`.
- `getCurrentUser()` returns the parsed object, or `null` if the key is missing or the stored value doesn't parse.
- A failed login clears the key. There is no logout code because the app has no logout button yet.
- The stored ID is for display and app logic only. It doesn't authenticate anything, and the server must check every request on its own.

## Testability changes

- The form listener is attached only when `typeof document !== "undefined"`.
- When `typeof module !== "undefined"`, `app.js` sets `module.exports = { login, getCurrentUser }`. The page loads and behaves exactly as before.

## Testing

- `package.json` gets the script `"test": "node --test"`. Tests live in `test/app.test.js`.
- The tests replace the global `fetch` and `sessionStorage` with fakes.
- Cases:
  1. A 2xx response with `userId` returns success and stores `currentUser`.
  2. A 2xx response without `userId` returns `{ success: false }` and stores nothing.
  3. A non-2xx response returns `{ success: false }` and clears an existing `currentUser`.
  4. A rejected `fetch` (network error) returns `{ success: false }` and clears an existing `currentUser`.
  5. `getCurrentUser()` returns `null` when nothing is stored and returns the stored object after a successful login.

## Out of scope

- Server-side login recording (backend repo).
- Logout and any "Signed in as …" UI.
