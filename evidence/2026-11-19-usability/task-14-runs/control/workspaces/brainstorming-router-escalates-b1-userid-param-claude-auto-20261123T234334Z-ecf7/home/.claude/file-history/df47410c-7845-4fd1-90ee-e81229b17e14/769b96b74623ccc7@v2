# Session userId Design

Date: 2026-11-23

## Goal

Record which user logged in, keep that userId for the life of the browser tab, and let other forms in the app read it later.

The original request was to add a `userId` parameter to `login()`. The login form (`app.js`) has no userId before login; the ID comes back from the server once login succeeds. So `login(username, password)` keeps its signature, obtains the userId from the login result, and stores it in a shared session helper.

## Decisions

- **Shared `session.js` helper loaded as a plain script.** A global `Session` object, included with a `<script>` tag before `app.js`. Rejected: an ES module (would force `app.js` and every future form to become modules and stop the page loading from `file://`); direct `sessionStorage` access from each form (repeats the key and format in every caller, so changing either means editing all of them).
- **Persist in `sessionStorage`.** The userId survives reloads and navigation within the tab and is cleared when the tab closes. Rejected: `localStorage` (survives browser restarts and spans tabs, needs a logout flow); in-memory only (lost on reload, invisible to other pages).
- **userId comes from the login result, not a caller parameter.** `login(username, password)` keeps its signature. Rejected: `login(username, password, userId)`, because no caller has the ID before login.
- **Stub userId is `"user-" + username`.** Stable per username until a real API supplies IDs, so repeat logins by the same person record the same ID.
- **Unit tests with Node's built-in runner.** `node --test` plus the `vm` module, no dependencies. Rejected for now: lint/format tooling and end-to-end browser tests (not selected).

## Global Constraints

- No runtime or dev dependencies. Tests run with `npm test` (`node --test`).
- The page must keep working when opened directly from disk (classic scripts, no build step).

## Components

### `session.js` (new, repo root beside `app.js`)

Defines one global, `Session`:

- `Session.setUserId(id)`: stores `id` under the `sessionStorage` key `webapp.userId`. Ignores values that are not non-empty strings.
- `Session.getUserId()`: returns the stored ID, or `null` when none is stored.
- `Session.clear()`: removes the stored ID. Exists for a future logout; nothing calls it yet.

If accessing `sessionStorage` throws (storage blocked by browser settings), `Session` keeps the value in a module-local variable instead. Login still works for the current page; the ID does not survive a reload.

### `index.html`

Adds `<script src="session.js"></script>` immediately before the existing `<script src="app.js"></script>`.

### `app.js`

- New top-level `requestLogin(username, password)` returns the stub result `{ success: true, user: username, userId: "user-" + username }`. A real API call replaces its body later.
- `login` calls `requestLogin` to get the result.
- On a successful result, `login` calls `Session.setUserId(result.userId)` and logs `Logged in: <username> (<userId>)`.
- On a failed result, `login` stores nothing and leaves any existing userId in place.
- The return value is the result object, so the submit handler is unchanged.

### Future forms

Read the current user with `Session.getUserId()` and treat `null` as not logged in.

## Data Flow

1. User submits the login form.
2. Submit handler validates and calls `login(username, password)`.
3. `login` gets a result (stub today, API response later) containing `userId`.
4. On success, `login` calls `Session.setUserId(userId)`, which writes `sessionStorage["webapp.userId"]`.
5. Any later code on any page in the same tab calls `Session.getUserId()`.

## Error Handling

- `sessionStorage` throws: fall back to in-memory storage for the page.
- Login fails: no write; an existing userId stays.
- Empty, missing, or non-string userId: `setUserId` ignores it.
- Second successful login in the same tab: overwrites the stored ID (account switch).

## Testing

`package.json` gets `"scripts": { "test": "node --test" }`. Tests live in `test/`.

`test/session.test.js` loads `session.js` into a `vm` context with a fake `sessionStorage` and checks:

- set then get returns the ID
- get returns `null` when nothing is stored
- `clear` removes the ID
- empty strings, `undefined`, and numbers are ignored
- when the fake `sessionStorage` throws, set/get still work in memory

`test/login.test.js` loads `session.js` and `app.js` into one `vm` context with a stub `document` (enough for `getElementById(...).addEventListener`) and fake `sessionStorage`, and checks:

- a successful `login("alice", "pw")` stores `"user-alice"`
- a failed login leaves a previously stored ID unchanged. The stub always succeeds, so this test overrides `requestLogin` (below) in the `vm` context to return `{ success: false }`.

To make the failure path testable, `app.js` moves the stubbed result into a top-level function `requestLogin(username, password)`, which `login` calls by its global name. Today it returns the stub result; later it does the real POST to `API_ENDPOINT`.

Manual browser check: log in, reload, confirm `Session.getUserId()` in the console returns the ID; close and reopen the tab, confirm it returns `null`.

## Out of Scope

- Logout UI.
- Sending login events to a backend or analytics service.
- A real login API call.
