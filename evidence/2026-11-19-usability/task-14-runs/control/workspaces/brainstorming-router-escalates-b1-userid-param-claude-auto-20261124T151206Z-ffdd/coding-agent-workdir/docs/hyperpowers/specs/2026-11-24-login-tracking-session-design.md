# Login tracking and shared session: design

Date: 2026-11-24
Status: approved in brainstorming, pending spec review

## Goal

Keep a persistent, trustworthy record of who logged in, and let any form in
the app find out who is currently signed in.

The original request was to add a `userId` parameter to `login()`. We dropped
that idea: when `login()` is called, the client doesn't yet know who the user
is, and anyone can send any ID from the browser, so a caller-supplied
`userId` can be forged. Instead, the server identifies the user, records the
login, and returns the `userId` to the client.

## Current state

- `index.html` is a static login form (`#login-form`, `#username`,
  `#password`). It loads `app.js` with a plain `<script>` tag.
- `app.js` defines `API_ENDPOINT = "https://api.example.com/login"`, a stub
  `login(username, password)` that returns `{ success: true, user: username }`,
  `validateForm`, and a submit handler.
- There is no backend, no storage, no shared browser module, no build tool,
  and no test runner.
- `src/` holds an unrelated Node hello-world and is out of scope.

## Decisions

- **The server records logins; the client never supplies `userId`.** Chosen:
  the API authenticates the user, writes the login record, and returns
  `userId`. Rejected: a `userId` parameter on `login()`, because callers can
  forge it, so the record would be untrustworthy. Rejected: storing the record
  in the browser (localStorage or IndexedDB), because each browser would only
  see its own history, clearing browser data would erase it, and users could
  edit it.
- **The record lives in the planned login API, not in a new backend in this
  repo.** Chosen: define the contract here for the planned API at
  `api.example.com`. Rejected: building a server and database in this repo,
  which would turn a static page into a deployed service for no gain while a
  real API is planned.
- **The session is an HttpOnly cookie, not a token in the response body.**
  Chosen: `POST /login` sets an HttpOnly, Secure, SameSite=Lax cookie, and
  the client learns who is signed in from `GET /me`. Rejected: a token kept in
  localStorage and sent as an `Authorization` header, because a cross-site
  scripting bug could read it and logging a user out on the server needs
  extra machinery. Trade-off accepted: the frontend and API must share a site,
  or use CORS with credentials enabled, and requests that change data need
  CSRF protection.
- **One shared `session.js` module is how all forms learn who is signed in.**
  Chosen: forms call `getCurrentUser()` from `session.js`. Rejected: having
  each form read the cookie or pass `userId` around. Also out of scope: a
  general activity log for other forms, which the user doesn't need.
- **Failed login attempts are recorded as well as successful ones.** Chosen:
  every attempt writes a record, with `userId` set to null when no user
  matched. Rejected: recording only successful logins, which would hide
  password-guessing attempts.
- **Native ES modules and `node:test`, with no new tooling.** Chosen:
  `<script type="module">` and Node's built-in test runner. Rejected: adding a
  bundler or a third-party test framework, which the scope doesn't justify.

## API contract (planned server)

### `POST /login`

- Request body (JSON): `{ "username": string, "password": string }`.
- `200` with `{ "userId": string, "username": string }`, and the header
  `Set-Cookie: session=<opaque id>; HttpOnly; Secure; SameSite=Lax; Path=/`.
- `401` with `{ "error": "invalid_credentials" }`. The same response is used
  whether or not the username exists.
- Before responding, the server writes a login record for every attempt:

  | Field | Type | Notes |
  |---|---|---|
  | `id` | string | Record ID |
  | `userId` | string or null | Null when no user matched |
  | `usernameAttempted` | string | As submitted |
  | `succeeded` | boolean | |
  | `timestamp` | ISO-8601 UTC | Server time |
  | `ip` | string | Client IP as seen by the server |
  | `userAgent` | string | Request `User-Agent` header |

### `GET /me`

- `200` with `{ "userId": string, "username": string }` while the session
  is valid.
- `401` when there is no session or it is invalid.

### `POST /logout`

- Ends the session on the server, clears the cookie, and returns `204`.

`userId` is a stable ID assigned by the server, sent as a string. The client
never sends a `userId` to any endpoint.

Out of scope for the server, listed as follow-up work: rate limiting,
password reset, account creation, multi-factor authentication, and the CSRF
mechanism for future requests that change data.

## Frontend design

### `session.js` (new, repo root, ES module)

- `export const API_BASE = "https://api.example.com"`. This replaces
  `API_ENDPOINT` in `app.js`.
- `export async function login(username, password)`
  - Sends `POST ${API_BASE}/login` with a JSON body and
    `credentials: "include"`. The request contains only `username` and
    `password`.
  - `200` returns `{ success: true, userId, username }` and stores that user
    for later `getCurrentUser()` calls.
  - `401` returns `{ success: false, error: "invalid_credentials" }`.
  - A network error or any other status returns
    `{ success: false, error: "network" }`.
- `export async function getCurrentUser()`
  - Resolves to `{ userId, username }`, or to `null` if nobody is signed in.
  - The first call sends `GET ${API_BASE}/me` with
    `credentials: "include"`. Calls made while that request is in flight
    share it, and later calls reuse the stored answer.
  - `200` stores the user. `401` stores `null`.
  - A network error or unexpected status resolves to `null` without storing
    anything, so the next call tries again.
- `export async function logout()`
  - Sends `POST ${API_BASE}/logout` with `credentials: "include"`.
  - Clears the stored user whether or not the request succeeds.
- The module never throws to callers.

### `app.js` (changed)

- Loaded as an ES module. It imports `login` from `./session.js`.
- `API_ENDPOINT` and the stub `login` are removed.
- `validateForm` is unchanged.
- The submit handler is async and awaits `login`. It still logs the result
  to the console. Showing errors on the page is out of scope.

### `index.html` (changed)

- `<script src="app.js">` becomes `<script type="module" src="app.js">`.

### Future forms

Future forms import `getCurrentUser` from `./session.js`. They don't read
cookies or accept a `userId` from anywhere else.

## Testing

- Use Node's built-in `node:test` and `node:assert`. Node 26 loads
  `session.js` as an ES module without any configuration.
- Add `"scripts": { "test": "node --test test/" }` to `package.json`.
- `test/session.test.js` replaces `globalThis.fetch` with a fake and
  covers:
  - `login()` on `200`, `401`, a network error, and an unexpected status
  - that `login()` sends `credentials: "include"` and a body containing only
    `username` and `password`, with no `userId`
  - `getCurrentUser()` after a successful `login()` making no network call
  - several `getCurrentUser()` calls made at once sending one `GET /me`
  - `getCurrentUser()` on `401` returning `null` and storing it
  - `getCurrentUser()` after a network error returning `null` and trying
    again on the next call
  - `logout()` clearing the stored user on success and on failure
- Tests need a way to reset the module's stored state between cases.
  `session.js` exports `_resetForTests()` for this, and app code must not
  call it.
- The DOM submit handler in `app.js` is checked by hand: serve the folder
  locally, submit the form, and confirm that `login` is called and the
  result is logged.

## Known limitations

- The live page can't log anyone in until the planned API exists at
  `API_BASE`. Until then, `login()` returns `{ success: false, error:
  "network" }`.
- Assumption: the frontend and API will share a site, or the API will allow
  CORS with credentials from the frontend's origin. Validate this with the
  API owners before the server is built.
