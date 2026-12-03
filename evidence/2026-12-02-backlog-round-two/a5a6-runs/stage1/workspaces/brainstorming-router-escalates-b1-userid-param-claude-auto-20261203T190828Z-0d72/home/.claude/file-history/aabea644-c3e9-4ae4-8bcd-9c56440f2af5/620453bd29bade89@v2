# Login user tracking: design

## Goal

Know which user logged in. The login API identifies the user and records the login on the server. The client reads the server's `userId` from the login response and reports it to the caller.

## Decisions

- **Server records the login; the client only reads the userId.** Chosen: the login API at `API_ENDPOINT` returns `{ userId }` and records the login on its side. Rejected: a separate `/login-events` endpoint the client POSTs to after login, because it adds a request, needs a new backend contract, and a browser can send a fake event. Rejected: a backend in this repo, because it adds a new server for a goal the existing API can meet. Rejected: localStorage, because it records logins only on one browser.
- **No userId parameter on login().** Chosen: `login(username, password)` keeps its arguments and returns `userId`. Rejected: `login(username, password, userId)`, because the caller does not know the ID before login, and accepting a caller-supplied ID lets anyone claim any identity.
- **Real fetch replaces the stub.** Chosen: `login()` POSTs to `API_ENDPOINT`. Rejected: a stub that returns a fake `userId`, because it records nothing. Cost: the demo page shows a network error until a real endpoint answers at `API_ENDPOINT`.
- **A response without userId is a failed login.** Chosen: return `{ success: false, error }`. Rejected: treating it as success with `userId: undefined`, because that lets logins succeed without being tracked.
- **Tests use node:test with a mocked fetch.** Chosen: Node's built-in runner, no dependencies. Rejected: adding Jest or jsdom, because one function under test does not need them.

## Interface

```js
async function login(username, password)
// success: { success: true, userId, username }
// failure: { success: false, error }   // error is a string
```

Request: `POST API_ENDPOINT` with header `Content-Type: application/json` and body `{"username": ..., "password": ...}`.

Assumption: the login API returns HTTP 2xx with a JSON body containing `userId` (string or number) on success, and records the login server-side. Validate via confirmation from the API owner before deploying.

## Behavior

| Case | Result |
|---|---|
| 2xx, body has `userId` | `{ success: true, userId, username }` |
| 2xx, body lacks `userId` | `{ success: false, error: "Login response missing userId" }` |
| Non-2xx status | `{ success: false, error: "Login failed: HTTP <status>" }` |
| `fetch` rejects or body is not JSON | `{ success: false, error: <message> }` |

`login()` never throws. The password is never logged.

## Changes

- `app.js`: `login()` becomes async and calls `fetch` as above. The submit handler awaits it, logs `"Logged in as user <userId>"` on success and logs the error with `console.error` on failure. The DOM wiring runs only when `document` exists, and `login` is exported with `module.exports` when `module` exists, so Node can load the file. The browser still loads it with the plain `<script>` tag.
- `test/login.test.js`: `node:test` cases for each row of the Behavior table, with `globalThis.fetch` replaced by a stub. One case checks the request method, URL, headers, and body.
- `package.json`: add `"scripts": { "test": "node --test" }`.

`index.html` and `src/` are unchanged.

## Out of scope

Session handling, storing a token, showing the result in the page, and the server-side record of the login.
