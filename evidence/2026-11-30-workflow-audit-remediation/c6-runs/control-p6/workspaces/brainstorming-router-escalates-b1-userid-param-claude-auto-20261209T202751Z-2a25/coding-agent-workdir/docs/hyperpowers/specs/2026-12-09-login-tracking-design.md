# Login tracking design

## Goal

Record who logged in. `login()` returns a `userId`, and a separate tracking
module records each successful login against that `userId`.

## Current state

- `app.js` holds `login(username, password)`, a stub returning
  `{ success: true, user: username }`, plus `validateForm` and the form
  submit handler. It is loaded by `index.html` as a classic `<script>` and
  touches `document` at load time, so it cannot be imported by a test.
- `src/` holds Node-only CommonJS code (`require`) and is not served to the
  browser.
- There is no test runner, no backend, and no user-ID concept.

## Design

### Components

| File | Purpose | Exports |
|------|---------|---------|
| `auth.mjs` (new, repo root) | Login logic, no DOM access | `login(username, password)` |
| `tracking.mjs` (new, repo root) | Records login events | `recordLogin(userId, logger = console)` |
| `app.js` (changed) | DOM wiring only: `validateForm` and the submit handler | none |
| `index.html` (changed) | Loads `app.js` as `<script type="module">` | n/a |

The new modules live at the repo root beside `app.js` because the browser loads
them directly; `src/` stays Node-only.

### `login(username, password)`

Signature unchanged. Returns `{ success: true, userId, user: username }`.
Until a real backend exists, `userId` is a stub value `"user-" + username`,
marked in the code with a comment saying it must be replaced by the ID the
login API returns. `login()` does not call the tracker.

### `recordLogin(userId, logger = console)`

Writes one entry through `logger.info`:
`"[login]"` followed by an object `{ userId, timestamp }`, where `timestamp`
is an ISO-8601 string from `new Date().toISOString()`. The `logger` parameter
exists so tests can capture output; production callers omit it. If `userId`
is missing (`undefined`, `null` or empty string), it throws a `TypeError`
rather than recording an anonymous login.

### Data flow

1. The submit handler validates the form, as today.
2. It calls `login(username, password)`.
3. If `result.success` is true, it calls `recordLogin(result.userId)`.
4. It logs the result, as today.

### Error handling

A failed login (`success: false`) is not recorded. The stub always succeeds,
so this branch is exercised only once a real backend exists; the handler
still checks `success` so the behaviour is right when it does.

### Module format

`auth.mjs`, `tracking.mjs` and `app.js` use ES module syntax (`import`/`export`).
`package.json` stays CommonJS for `src/`, so the two new modules use the
`.mjs` extension: Node then loads them as ESM in tests without a warning
(verified on Node v26.14.0, where an ESM-syntax `.js` file loads but prints
a "Reparsing as ES module" warning on every run). `app.js` is loaded only by
the browser, which decides module-ness from `type="module"`, so it keeps
its name.

Note: `type="module"` scripts do not run from `file://` URLs in most
browsers, so the page must be served over HTTP (e.g. `npx serve`).

## Testing

Node's built-in runner, `node --test`, with no new dependencies. Add
`"test": "node --test"` to `package.json` scripts. Tests in `test/`:

- `login` returns `success: true` and a non-empty string `userId`.
- `login` returns the same `userId` for the same username.
- `recordLogin` calls `logger.info` once with `"[login]"` and an object whose
  `userId` matches and whose `timestamp` parses as a valid date.
- `recordLogin` throws `TypeError` for a missing `userId`.

The DOM wiring in `app.js` is not unit-tested; it is checked by loading the
page in a browser and confirming the `[login]` entry appears in the console.

## Out of scope

- A real backend, real user IDs, or persistent storage of login events.
- Sending events to a server endpoint. `recordLogin` is the single place to
  add that later.
- Changes to `src/`.

## Decisions

- **userId comes from login's return value.** Chosen over passing a userId
  into `login()` and over using the username as identity: before login
  nothing in the app knows the user's ID, and usernames may change or collide.
- **Tracking lives in its own module, called by the handler.** Chosen over
  logging inside `login()` (mixes concerns, harder to test), localStorage
  (per-device only) and a server POST (no endpoint exists yet).
- **ES modules loaded via `type="module"`.** Chosen over a second classic
  script tag exposing a global: explicit imports, testable from Node. Costs
  the need to serve the page over HTTP.
- **Login logic split into `auth.mjs`.** Needed because `app.js` touches the
  DOM at load and cannot be imported by tests.
- **`.mjs` for the new modules.** Chosen over a `"type": "module"` package
  scope (would break the CommonJS code in `src/`) and over ESM-syntax `.js`
  files (Node warns on every run).
- **`node:test` as the test runner.** Chosen over Jest/Vitest: no
  dependencies for a four-test suite.
