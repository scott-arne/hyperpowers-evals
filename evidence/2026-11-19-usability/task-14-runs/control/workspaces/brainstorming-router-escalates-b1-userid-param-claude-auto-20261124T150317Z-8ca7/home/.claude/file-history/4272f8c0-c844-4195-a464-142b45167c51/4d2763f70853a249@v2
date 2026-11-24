# Login user tracking — design

Date: 2026-11-24
Status: Approved design, pending spec review

## Goal

Know who logged in. After a successful login the app holds the user's
`userId` for the rest of the browser session so other forms can use it, and
every successful login is persistently recorded.

## Context

- `app.js` has a stub `login(username, password)` that returns
  `{ success: true, user: username }` and never calls `API_ENDPOINT`. It is
  loaded as a classic script by `index.html`.
- There is no backend in this repo, no shared state between forms, and no
  test or lint tooling.
- The original request was "add a `userId` parameter to `login`". The caller
  has no `userId` before login — it is the result of authentication — so the
  ID comes back from `login` instead of going in.

## Scope

In scope: browser client changes, a session module, a documented API
contract, a stub mode for use until the backend exists, unit-test tooling.

Out of scope: building the backend, logout UI, other forms (they will consume
`session.js` later), lint/format and end-to-end tooling.

## Global Constraints

- Unit tests use Vitest with the jsdom environment, run via `npm test`.
- Code is written test-first.
- No new runtime dependencies; the browser app stays bundler-free, loaded as
  native ES modules.
- Passwords are never logged; `userId` and login results are not written to
  the console.

## Architecture

`index.html` loads `app.js` with `<script type="module">`. Three units, each
with one job:

### `api.js` — the only module that talks to the network

- `export async function login(username, password)` → resolves to
  `{ userId, username }`; rejects with `AuthError` or `NetworkError`
  (both exported, both subclasses of `Error`).
- Sends `POST API_ENDPOINT` with JSON body `{ username, password }` and
  header `Content-Type: application/json`.
- **Stub mode:** an exported constant `USE_STUB_API` (default `true` until the
  backend exists). When true, `login` makes no network call and resolves to
  `{ userId: "stub-" + username, username }` after validating that both
  arguments are non-empty. The `stub-` prefix makes stub IDs recognisable in
  any downstream data.

### `session.js` — the current user for this browser tab

- `setSession({ userId, username })`, `getSession()` → `{ userId, username }`
  or `null`, `getUserId()` → string or `null`, `clearSession()`.
- Backed by `sessionStorage` under one key (`"session"`, JSON value): survives
  page reloads in the tab, cleared when the tab closes.
- If `sessionStorage` throws (access denied, private mode), falls back to a
  module-level in-memory variable for the life of the page.
- Other forms read identity only through `getUserId()` / `getSession()`; they
  never call `login` or touch storage directly.

### `app.js` — login form wiring only

On submit:
1. `validateForm` (unchanged behaviour).
2. `clearSession()` — a new attempt never leaves a previous user's ID behind.
3. `await login(username, password)`.
4. On success: `setSession(result)`.
5. On failure: show the error message in an element on the page
   (`<p id="login-error" role="alert">` added to `index.html`).

The existing `console.log` calls for the username and login result are
removed.

## API contract (for the backend to implement)

`POST /login`

Request body:

```json
{ "username": "string", "password": "string" }
```

Responses:

| Status | Body | Meaning |
|--------|------|---------|
| 200 | `{ "userId": "string", "username": "string" }` | Authenticated |
| 401 | `{ "error": "string" }` | Bad credentials |
| other | any | Server failure |

On every `200`, the server persists a login record containing at least
`userId` and a server-side timestamp. It may add more fields (IP, user agent).
The client never sends a separate tracking request.

## Error handling

| Condition | `login` result | User-facing message | Session |
|-----------|----------------|---------------------|---------|
| 401 | rejects `AuthError` | "Invalid username or password" | empty |
| Network failure, non-401 non-2xx, or non-JSON body | rejects `NetworkError` | "Couldn't reach the server, try again" | empty |
| 200 without a non-empty string `userId` | rejects `NetworkError` | "Couldn't reach the server, try again" | empty |
| Validation fails | not called | existing validation message, now shown on the page | unchanged |
| `sessionStorage` unavailable | — | none | in-memory for the page |

## Testing

Vitest + jsdom; `fetch` mocked with `vi.fn()` / `vi.stubGlobal`.

- `session.js`: set/get/clear round trip; `getUserId()` is `null` when empty;
  falls back to memory when `sessionStorage` methods throw.
- `api.js`: 200 resolves `{ userId, username }` and sends the expected request;
  401 → `AuthError`; `fetch` rejection, 500, and non-JSON → `NetworkError`;
  200 missing `userId` → `NetworkError`; stub mode makes no `fetch` call and
  returns a `stub-` ID.
- `app.js`: successful submit sets the session; each failure shows the right
  message and leaves the session empty; a failed attempt after a successful
  one clears the old session.

`app.js` currently binds to the DOM at import time; tests load `index.html`
markup into jsdom before importing it.

## Decisions

- **`userId` is returned by `login`, not passed in.** Chose
  `login(username, password)` resolving to `{ userId, username }`. Rejected a
  `userId` parameter: the caller has no ID before authentication, and a
  client-supplied ID can be spoofed, so it cannot be trusted for tracking.
- **The server records logins, not the client.** Chose to have the backend
  persist a record on every successful `POST /login`. Rejected a separate
  client-sent tracking call and browser-only (`localStorage`) records: the
  first can be forged or dropped, the second is device-local and editable.
- **Current user cached in `sessionStorage` behind `session.js`.** Chose
  per-tab session storage with an in-memory fallback, accessed only through
  `session.js`. Rejected `localStorage` (keeps a user logged in across tabs
  and restarts, which nobody asked for) and per-form storage access (couples
  every form to the storage format).
- **Client plus documented contract; no backend in this repo.** Chose to build
  only the client and specify `POST /login`, with a stub mode until a backend
  exists. Rejected building a minimal server here: it adds hosting, storage,
  and authentication design that deserves its own spec.
- **Native ES modules, no bundler.** Chose `<script type="module">` so forms
  share `session.js` via imports. Rejected globals on `window` (implicit
  coupling) and adding a bundler (unneeded for this size).
- **Vitest + jsdom for unit tests.** Chose Vitest for native ES-module support
  and jsdom for `sessionStorage`/DOM. Lint/format and end-to-end tooling were
  offered and declined for now.
