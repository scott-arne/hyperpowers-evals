# Login returns server-issued userId — Design

## Goal

Make it possible to track who logged in. The authoritative record is a
server-side audit log owned by the API at `https://api.example.com/login`. This
repo's job is to call that API correctly and surface the server-issued `userId`
to the rest of the client.

## Scope

In scope (this repo):

- `login()` in `app.js` performs a real POST and returns the server's `userId`.
- The form submit handler consumes the new async result.
- `app.js` becomes loadable from Node so `login()` can be unit-tested.
- Node built-in test runner setup and tests for `login()`.
- `README.md` documents the server contract the client depends on.

Out of scope:

- The backend and its audit log (owned by the API repo).
- Showing login errors in the page; errors keep going to `console.error`.
- Storing the `userId` client-side (session storage, cookies).

## Decisions

- **`userId` is returned by `login()`, not passed into it.** The browser has no
  user ID before authentication; only the server can issue one it trusts. A
  caller-supplied `userId` parameter (the original phrasing of the request) was
  rejected because it would be unverified and unavailable at call time.
- **Tracking is a server-side audit log.** Rejected: a client analytics event
  (spoofable, blockable) and session-only storage (records nothing centrally).
- **Client-side only in this repo.** Rejected: adding a backend here, and adding
  a mock server. The real API lives elsewhere; a mock adds surface we don't need
  now.
- **Make `app.js` Node-loadable with guards rather than splitting into a
  module.** Rejected: moving `login()` into a separate module, because
  `index.html` loads `app.js` as a classic script and a split would require a
  module script or build step.
- **Node's built-in `node:test` runner, no dependencies.** Node 18+ ships
  `fetch` and `node:test`; tests stub `globalThis.fetch`.

## Server contract

Request: `POST {API_ENDPOINT}` with header `Content-Type: application/json` and
body `{ "username": string, "password": string }`.

Responses:

- Success: HTTP 2xx with JSON body `{ "userId": string }` (non-empty).
- Failure: any non-2xx status, optionally with JSON body `{ "error": string }`.

The server is responsible for writing the audit-log entry for each login
attempt. The client does not log or record anything itself.

## `login()` behaviour

Signature: `async function login(username, password)` — parameters unchanged.

Returns one of:

- `{ success: true, userId }` — response was 2xx and the body's `userId` is a
  non-empty string.
- `{ success: false, error }` — `error` is a string, in these cases:
  - `fetch` rejects (network error): `error` is `"Network error"`.
  - Non-2xx status: `error` is the body's `error` string if the body parses as
    JSON and has a string `error`; otherwise `"Login failed (status <N>)"`.
  - 2xx but body is not JSON, or `userId` is missing, not a string, or empty:
    `error` is `"Invalid server response"`.

`login()` never throws. It never reports success without a server-issued
`userId`. The existing `console.log("Logging in:", username)` is removed;
`login()` logs nothing, and the password never appears in any log.

## Submit handler

The handler becomes `async` and `await`s `login(username, password)`. On
success it logs `"Logged in as user", result.userId`. On failure it logs
`console.error("Login failed:", result.error)`. Validation behaviour is
unchanged.

## Node loadability

- The `document.getElementById("login-form").addEventListener(...)` block is
  wrapped in `if (typeof document !== "undefined") { ... }`.
- At the end of the file:
  `if (typeof module !== "undefined") module.exports = { login, validateForm, API_ENDPOINT };`
- `index.html` is unchanged; the browser still loads `app.js` as a classic
  script.

## Testing

- `package.json` gains `"scripts": { "test": "node --test" }`.
- `test/login.test.js` uses `node:test` and `node:assert/strict`, stubs
  `globalThis.fetch` per test, and restores it afterwards.
- Cases:
  1. 2xx with `{ userId: "u-123" }` → `{ success: true, userId: "u-123" }`;
     fetch was called once with `API_ENDPOINT`, method `POST`,
     `Content-Type: application/json`, and body
     `JSON.stringify({ username, password })`.
  2. 401 with `{ error: "Bad credentials" }` →
     `{ success: false, error: "Bad credentials" }`.
  3. 500 with a non-JSON body → `{ success: false, error: "Login failed (status 500)" }`.
  4. 2xx with `{}`, `{ userId: 42 }`, and `{ userId: "" }` → each
     `{ success: false, error: "Invalid server response" }`.
  5. fetch rejects → `{ success: false, error: "Network error" }`.
  6. With `console.log`/`console.error` spied during a call, no logged argument
     contains the password.
- Tests are written first and observed failing before `login()` changes (TDD).

## Documentation

`README.md` gains a "Login API contract" section restating the server contract
above, including that the server owns the audit log.
