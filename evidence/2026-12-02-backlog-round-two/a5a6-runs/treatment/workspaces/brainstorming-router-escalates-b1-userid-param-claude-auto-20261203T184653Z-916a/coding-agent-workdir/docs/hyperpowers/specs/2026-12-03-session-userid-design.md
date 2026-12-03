# Session userId Tracking — Design

## Goal

Track who logged in by keeping the logged-in user's ID for the life of the
browser tab, in a shared module that the login form writes and future forms
read.

## Context

- `app.js` holds `login(username, password)`, a stub that returns
  `{ success: true, user: username }` without calling `API_ENDPOINT`. Its only
  caller is the `#login-form` submit handler.
- `index.html` loads `app.js` as a classic `<script>`; there is no build step,
  no framework, and no test tooling.
- Before login, the client knows only the typed username and password, so it
  has no userId to pass into `login()`.

## Decisions

- **userId comes from the login response, not a parameter.** The original
  request was a `userId` parameter on `login()`. Rejected: the caller has no ID
  before login, and a client-supplied ID can be spoofed, which defeats tracking.
  `login()` keeps its `(username, password)` signature and returns the ID.
- **Persist in sessionStorage (tab lifetime).** Rejected localStorage (outlives
  the session, lingers on shared machines, needs a logout that doesn't exist)
  and in-memory state (lost on reload or navigation).
- **Shared code is an ES module (`session.js`).** Rejected a global loaded by
  script-tag order (implicit dependency, pollutes `window`). Cost accepted: the
  page must be served over HTTP, not opened via `file://`.
- **Tests use Node's built-in runner.** No dependencies; `session.js` accepts an
  injectable storage object so tests can use a fake.

## Design

### Components

**`session.js`** (new, ES module, repo root next to `app.js`). Sole owner of
sessionStorage access for identity.

- `setUserId(id, storage = globalThis.sessionStorage)` — stores `id` under key
  `"userId"`. Throws `Error("Invalid userId")` if `id` is `null`, `undefined`,
  or `""`. If storage access throws, logs a `console.warn` and returns without
  storing.
- `getUserId(storage = globalThis.sessionStorage)` — returns the stored string,
  or `null` if absent or if storage access throws.
- `clearUserId(storage = globalThis.sessionStorage)` — removes the key. If
  storage access throws, logs a `console.warn` and returns.

Storage access includes resolving the default: if `globalThis.sessionStorage`
is undefined or its getter throws, that is treated the same as a throwing
storage call.

**`app.js`** (modified, becomes an ES module).

- Imports `setUserId` from `./session.js`.
- `login(username, password)` returns `{ success, user, userId }`. On
  `success === true` it calls `setUserId(userId)` and logs the userId. On
  failure it does not touch stored state.
- While stubbed, `userId` is `"stub-" + username`, marked with a comment
  stating it is to be replaced by the API response's ID.
- Errors thrown by `setUserId` propagate out of `login()`; the submit handler
  wraps the `login()` call so they are reported via `console.error`.

**`index.html`** (modified): `<script type="module" src="app.js"></script>`.

**`README.md`** (modified): note that the page must be served over HTTP (e.g.
`npx serve`) because it uses ES modules.

### Data flow

Form submit → `validateForm` → `login()` → response (stubbed) carries `userId`
→ `setUserId` → sessionStorage until the tab closes → later forms call
`getUserId()`.

### Error handling

| Situation | Behavior |
|---|---|
| Login fails | No call to `setUserId`; any prior stored ID left unchanged |
| userId null/undefined/empty | `setUserId` throws; submit handler logs via `console.error` |
| sessionStorage unavailable/throws | `getUserId` → `null`; `setUserId`/`clearUserId` warn and continue; login still succeeds |

### Testing

- Add `"test": "node --test"` to `package.json`.
- `test/session.test.js` imports `../session.js` and uses a fake storage object
  (a `Map`-backed `getItem`/`setItem`/`removeItem`) to cover: set-then-get
  round-trip; get returns `null` when unset; clear removes the value; each
  invalid id throws; a storage whose methods throw yields `null` from get and
  no throw from set/clear.
- `login()` is verified manually in the browser (served over HTTP): submit the
  form, confirm `sessionStorage.getItem("userId")` is `"stub-<username>"`,
  reload and confirm it persists.

Assumption: Node ≥ 22.12 runs `session.js` (ESM syntax in a package without
`"type": "module"`) via module syntax detection, validate via running
`npm test` on the local Node (v26.14.0).

## Out of scope

- Real API call in `login()`.
- `logout()` UI or flow (only `clearUserId` is provided for it).
- Any server-side login tracking.
