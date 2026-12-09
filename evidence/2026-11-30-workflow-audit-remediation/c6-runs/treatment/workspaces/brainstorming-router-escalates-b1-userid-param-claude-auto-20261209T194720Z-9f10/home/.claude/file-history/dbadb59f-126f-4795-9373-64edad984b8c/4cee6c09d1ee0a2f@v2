# Keep the logged-in userId across the app

## Goal

After a successful login, record who logged in (their userId) so it persists
until logout and can be read by any form in the app, including forms that do
not exist yet.

## Current state

- `app.js` is a single classic `<script>` loaded by `index.html`.
- `login(username, password)` is a stub that logs the username and returns
  `{ success: true, user: username }`. Its only caller is the login form's
  submit handler.
- `package.json` has no `"type"` field; `src/index.js` and `src/utils.js` are
  CommonJS Node code unrelated to the web page.
- There is no test setup.

## Design

### `session.mjs` (new, repo root beside `app.js`)

- `createSession(storage)` returns an object with:
  - `getUserId()`: the stored string, or `null` if nothing is stored or
    storage throws.
  - `setUserId(id)`: stores `id` under the key `"userId"`.
  - `clearUserId()`: removes the `"userId"` key.
- `storage` is any object with `getItem`, `setItem` and `removeItem`
  (the Web Storage interface).
- Named export `session`: an instance backed by `globalThis.localStorage`.
  When `globalThis.localStorage` is undefined (for example under Node), the
  instance is still created, and its calls behave like failing storage
  (see Error handling). Importing the module never throws.

### `app.js` changes

- Loaded as an ES module; imports `{ session }` from `./session.mjs`.
- `login(username, password)` keeps its signature and returns
  `{ success: true, user: username, userId: "stub-" + username }`. A comment
  marks the userId as a placeholder until the real API supplies one.
- The submit handler calls `session.setUserId(result.userId)` when
  `result.success` is true.

### `index.html` change

- `<script src="app.js">` becomes `<script type="module" src="app.js">`.

### Error handling

Web Storage can throw (private browsing, quota exceeded, storage disabled).
Each session method catches the error and logs a `console.warn`.
`getUserId()` then returns `null`, and `setUserId`/`clearUserId` return
normally. A storage failure never prevents login from completing.

### Testing

- `tests/session.test.mjs` uses Node's built-in `node:test` and
  `node:assert`, with an in-memory fake storage object.
- Cases: set then get returns the id; get with nothing stored returns
  `null`; clear then get returns `null`; a storage whose methods throw makes
  `getUserId()` return `null` and makes `setUserId`/`clearUserId` not throw;
  importing the module under Node (no `localStorage`) does not throw.
- `package.json` gains `"scripts": { "test": "node --test tests/" }`.
- `app.js` is not unit-tested: it touches the DOM when it loads, and its only
  change is a stub return value plus one call to the tested module.

## Decisions

- **`localStorage`, cleared by explicit logout.** Chosen so the user stays
  logged in across reloads and browser restarts. Rejected `sessionStorage`
  (forces re-login per tab) and a server-side session (the repo has no
  server; login is a stub).
- **ES module for sharing.** Chosen so each form imports what it uses and
  dependencies stay visible. Rejected a `window.session` global (relies on
  script order and hidden state).
- **`.mjs` extension.** Chosen so the browser and `node:test` load the same
  file without setting `"type": "module"` in `package.json`, which would
  break the CommonJS code in `src/`.
- **userId returned from `login()`, not passed into it.** Nothing on the page
  knows the userId before login; the server would supply it. Rejected adding
  a `userId` parameter, which would need a source the form does not have.
- **`clearUserId()` but no logout UI.** Nothing triggers logout yet; the
  button comes when there is somewhere to put it.
- **Storage failures never block login.** Tracking is secondary to letting
  the user in.
- **Tracking only, not authorization.** The stored userId can be edited by
  anyone with access to the browser, so no code may use it to decide what a
  user is allowed to do.

## Constraints

- No new dependencies.
- The page must be served over HTTP (for example `npx serve`); browsers block
  ES modules loaded from `file://`.
- Assumption: the static server used in development serves `.mjs` with a
  JavaScript MIME type, validate via loading the page and checking the
  browser console for a module MIME-type error.

## Out of scope

- A real login API call.
- Logout UI.
- Sending login events to any server.
