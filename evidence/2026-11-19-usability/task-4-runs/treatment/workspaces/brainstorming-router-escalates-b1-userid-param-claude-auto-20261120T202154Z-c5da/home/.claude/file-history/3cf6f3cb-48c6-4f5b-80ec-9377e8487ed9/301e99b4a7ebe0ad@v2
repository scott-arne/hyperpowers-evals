# Login Tracking and Shared Session — Design

Date: 2026-11-20
Status: Approved in chat, pending spec review

## Goal

Record who logged in, in a place that can be trusted, and give every form in
the app (current and future) two shared capabilities: knowing the current
user's `userId`, and reporting its own events to the server.

The original request was "add a userId parameter to login()". That was
rejected during design: the login form has no userId when it calls `login()`,
and a userId supplied by the browser could be forged. The userId instead comes
back from the server's login response.

## Decisions

- **The server records login events, not the browser.** `POST /login` writes
  the "user X logged in at T" record when it verifies credentials and returns
  the `userId`. Rejected: having the frontend call `track('login')` after a
  successful login, because a browser-sent record can be forged and is lost
  when the request fails, the tab closes, or a blocker drops it.
- **`userId` is returned by login, not passed into it.** Rejected: adding a
  `userId` parameter to `login()`, because the caller has no userId before
  authenticating and a client-supplied id cannot be trusted.
- **Session lives in sessionStorage.** It survives reloads and navigation
  within a tab and clears when the tab closes. Rejected: localStorage (needs a
  logout flow, lingers on shared machines) and in-memory only (other pages
  can't see who is logged in).
- **Three ES modules: `session.js`, `tracking.js`, `auth.js`.** Loaded through
  `<script type="module">`, no build step. Rejected: one combined auth module,
  because forms that only want `track()` would depend on login code.
- **Tests use Node's built-in runner with injected dependencies.** `node --test`
  adds no dependencies; modules accept optional `fetch`/storage arguments
  that default to browser globals. Rejected: adding Jest/Vitest plus a DOM
  environment, which is heavier than this code needs.
- **Frontend moves into `web/` with its own `package.json` (`"type": "module"`).**
  Node only treats `.js` as ES modules under a `"type": "module"` package, and
  setting that at the repo root would break the CommonJS `src/` sample.
  Rejected: root-level `"type": "module"` (breaks `src/index.js`) and `.mjs`
  extensions (some static servers serve `.mjs` with the wrong MIME type, which
  browsers reject for module scripts).

## Architecture

```
index.html ──(type="module")──> app.js
                                  │ imports
                                  ▼
                               auth.js ──► session.js
                                  │
                         tracking.js ──► session.js
```

### `session.js`

- `setUserId(id)`, `getUserId()` → id or `null`, `clearSession()`.
- Backed by sessionStorage under one key (`app.userId`). The only module that
  touches storage.
- Accepts an optional storage object (for tests); defaults to
  `globalThis.sessionStorage`.
- If storage is missing or throws on access, falls back to an in-memory value
  for the current page.

### `tracking.js`

- `track(eventName, data)` POSTs `{ event, userId, data, timestamp }` to
  `${baseUrl}/events`. `userId` comes from `getUserId()`; when nobody is logged
  in it is sent as `null` rather than the event being dropped. `timestamp` is
  an ISO-8601 string from the client clock.
- Never throws and never blocks the caller: a failed POST logs a
  `console.warn` and resolves.
- Accepts an optional `fetch` (for tests); defaults to `globalThis.fetch`.

### `auth.js`

- `login(username, password)` POSTs `{ username, password }` to
  `${baseUrl}/login`.
- 2xx with `{ userId }` → `setUserId(userId)`, return
  `{ success: true, userId }`.
- 401 → return `{ success: false, error: "Invalid username or password" }`.
- Any other non-2xx, or a network error → return
  `{ success: false, error: "Login failed, try again" }`.
- The session is written only on success; a failure leaves it untouched.
- Accepts an optional `fetch` (for tests); defaults to `globalThis.fetch`.

### Layout

```
web/
  package.json   {"type": "module"}
  index.html     (moved from repo root)
  app.js         (moved from repo root)
  session.js  tracking.js  auth.js
  test/*.test.js
```

### `app.js` and `index.html`

- `app.js` keeps `validateForm()` and the submit handler, which imports
  `login` from `auth.js` and shows the returned error message on the page
  (instead of only logging it).
- `index.html` loads `app.js` with `<script type="module">` and gains an
  element for the error message.

### Configuration

- A single base URL constant, `https://api.example.com`, shared by `auth.js`
  and `tracking.js` (replaces today's `API_ENDPOINT`, which points at
  `/login`).
- Assumption: the real API will live at that base URL with the contract
  below, validate via confirming with whoever builds the backend before it
  ships.

## Backend contract (out of repo)

| Endpoint | Request body | Success | Failure |
|---|---|---|---|
| `POST /login` | `{ username, password }` | 200 `{ userId }`, and the server records the login event | 401 bad credentials |
| `POST /events` | `{ event, userId, data, timestamp }` | 204 | any non-2xx (client ignores) |

The backend is not built in this repo. Until it exists, real requests to
`api.example.com` fail and the form shows "Login failed, try again".

## Testing

- Add `"scripts": { "test": "node --test web/" }` to the root `package.json`.
- Unit tests with fake `fetch` and fake storage:
  - successful login sets the session and returns `{ success: true, userId }`
  - 401 returns the invalid-credentials error and leaves the session empty
  - network error returns the generic error and leaves the session empty
  - `track()` sends the current `userId`
  - `track()` sends `userId: null` when nobody is logged in
  - `track()` resolves without throwing when the POST fails
  - session falls back to memory when storage throws
- Manual check: serve the folder with `python3 -m http.server -d web 8000`
  (browsers refuse module scripts from `file://`), open
  `http://localhost:8000`, and confirm the modules load and a failed login
  shows the error message.

## Out of scope

- Logout UI (session clears when the tab closes).
- Building the backend or storing login records.
- Wiring `track()` into any form other than login.
- The unrelated `src/` Node sample.
