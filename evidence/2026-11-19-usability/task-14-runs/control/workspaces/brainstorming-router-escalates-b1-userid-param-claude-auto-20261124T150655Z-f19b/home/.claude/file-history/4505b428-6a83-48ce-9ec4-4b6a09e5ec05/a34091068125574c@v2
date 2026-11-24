# Login userId tracking and shared session

## Goal

Record which user logged in, and keep their userId available to the rest of
the webapp until logout, so forms added later can read it.

## Decisions

- **The server provides the userId, not a new `login` parameter.** `login(username, password)`
  keeps its signature and returns `{ success, userId }`. Rejected: adding a
  `userId` parameter, because nothing on the client knows the ID before login
  and a client-supplied ID can be faked. Rejected: using the username as the ID,
  because it breaks if usernames can change.
- **The userId persists in localStorage until logout.** Rejected: sessionStorage,
  because it is lost when the tab closes and each tab would have its own session.
  Rejected for now: an HttpOnly server cookie, because there is no backend yet.
  The session module keeps that switch to a one-file change.
- **All storage access goes through one module, `session.mjs`.** Other code calls
  `setUserId`, `getUserId` and `clearSession`, and never reads localStorage
  directly.
- **Browser code uses ES modules with the `.mjs` extension.** Pages load scripts
  with `<script type="module">`. `.mjs` lets browsers and Node tests load the
  same files without setting `"type": "module"` in `package.json`, which would
  break the CommonJS code in `src/`. Rejected: a plain script that sets a
  `window.Session` global, because script order matters and dependencies are
  hidden. Cost: development needs a local server, since modules don't load
  from `file://`.
- **Logout is a function only, with no UI.** `clearSession()` is exported. The
  logout UI will be built along with the forms that need the userId.
- **Login logic moves out of `app.js` into `auth.mjs`.** This makes it testable
  in Node. `app.js` keeps only the DOM wiring.
- **Tests use Node's built-in runner (`node --test`).** No dependencies needed.

## Components

### `session.mjs` (new, repo root)

The only code that touches storage. Storage key: `drill.session.userId`.

- `setUserId(id)`: stores `id` and returns `true`. Returns `false` if storage throws.
- `getUserId()`: returns the stored ID, or `null` if nothing is stored or storage throws.
- `clearSession()`: removes the key. Storage errors are caught.

Each function looks up `globalThis.localStorage` when it is called, not when the
module loads, so tests can install a stand-in.

### `auth.mjs` (new, repo root)

- `login(username, password)`: stub. Returns `{ success: true, userId: "stub-" + username }`.
  When the real API exists, it will POST to the login endpoint and return the
  server's userId.
- `validateForm(formData)`: moved unchanged from `app.js`.
- `completeLogin(result)`: takes the result of `login`.
  - If `result.success` is false: stores nothing and returns `false`. Any
    existing session is left alone.
  - If the userId is missing or empty: stores nothing, logs with `console.error`,
    and returns `false`.
  - Otherwise: calls `setUserId(result.userId)` and logs
    `User logged in: <userId>`. If `setUserId` returns `false`, it logs a
    warning that the session won't persist. Returns `true`, because the login
    itself succeeded.

### `app.js` (modified)

Becomes an ES module. Imports `login`, `validateForm` and `completeLogin` from
`./auth.mjs`. The submit handler runs validation, then `login`, then
`completeLogin`. It contains no logic of its own.

### `index.html` (modified)

`<script src="app.js">` becomes `<script type="module" src="app.js">`.

### `package.json` (modified)

Adds `"scripts": { "test": "node --test" }`.

## Data flow

1. The form is submitted and `validateForm` passes.
2. `login` returns `{ success: true, userId }`.
3. `completeLogin` stores the userId and logs the login.
4. Any page loaded afterwards gets the ID from `getUserId()` until `clearSession()` is called.

For now, "tracking" means the console log in `completeLogin`. A future
analytics or audit call goes in the same place.

## Error handling

| Case | Behavior |
|------|----------|
| Login fails | Nothing stored; existing session left alone |
| Login succeeds but the userId is missing or empty | Nothing stored; `console.error` |
| localStorage unavailable or throws | Login finishes on this page; warning logged; ID doesn't persist |

## Testing

Tests go in `test/*.test.mjs` and run with `npm test`. Each test installs an
in-memory localStorage stand-in on `globalThis`.

- `session.mjs`: set then get returns the ID. Get returns `null` when nothing is
  stored. `clearSession` removes the ID. When storage throws, `set` returns
  `false` and `get` returns `null`, with no exception.
- `auth.mjs`: `login` returns `stub-<username>`. `completeLogin` stores the ID on
  success. It stores nothing and keeps an existing session on failure. It
  refuses a missing or empty userId.

Manual check: run `npx serve`, log in, confirm `drill.session.userId` appears
in the browser's localStorage, reload, and confirm it's still there.

## Out of scope

Logout UI, a "logged in as" indicator, the real login API call, and server-side
sessions or cookies.
