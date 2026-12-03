# Login Tracking Design

## Goal

Record who logged in. Each successful login stores the user's ID and a
timestamp, and the record persists. Forms added later can use the same
tracker.

The original request was to add a `userId` parameter to `login()`. That
was dropped: the login form only collects username and password, so the
caller has no user ID before login. The ID comes *out* of `login()`
instead of going in.

## Current State

- `index.html` loads `app.js` with a classic `<script>` tag.
- `app.js` has a stub `login(username, password)` returning
  `{ success: true, user: username }`, plus `validateForm` and a form
  submit handler that calls them.
- Nothing records logins except `console.log("Logging in:", username)`.
- There is no test setup. `package.json` has no `scripts` entry, and
  `src/` holds a separate CommonJS entry point that this work doesn't
  touch.

## Design

### Tracker module: `tracker.mjs` (repo root, next to `app.js`)

An ES module with one job: record logins through a storage adapter.

- `createTracker(storage)` returns `{ recordLogin(userId), getLogins() }`.
  - `storage` is any object with `load(): Array` and `save(Array): void`.
  - `recordLogin(userId)` appends `{ userId, timestamp }` to the list,
    where `timestamp` is `new Date().toISOString()`, then saves the list.
  - `getLogins()` returns the stored list, oldest first.
- `localStorageAdapter(key = "loginHistory", store = globalThis.localStorage)`
  returns a storage adapter that keeps a JSON array under `key`. The
  `store` argument lets tests pass in an in-memory fake.
- `loginTracker` is an exported default instance,
  `createTracker(localStorageAdapter())`, created lazily on first use so
  that importing the module in Node (where there is no localStorage)
  doesn't throw.

A server adapter that implements the same `load`/`save` interface can
replace `localStorageAdapter` later without changing any caller. Building
it is out of scope here.

### Changes to `app.js` and `index.html`

- `login(username, password)` keeps its signature and returns
  `{ success: true, userId }`. Until a real API exists, the stub sets
  `userId` to `username`.
- `app.js` imports `loginTracker` from `./tracker.mjs`. When the submit
  handler gets `result.success`, it calls
  `loginTracker.recordLogin(result.userId)`.
- `index.html` loads `app.js` with `<script type="module" src="app.js">`.
  Module scripts are deferred, so the existing
  `document.getElementById("login-form")` still finds the form.

### Error Handling

- `recordLogin` throws `TypeError` when `userId` is empty or not a
  string, because that is a programming error in the caller.
- If storage fails (localStorage missing, quota exceeded, a `save` that
  throws), `recordLogin` catches the error, calls `console.warn`, and
  returns normally. Tracking must never block a login.
- If the stored value is missing, isn't valid JSON or isn't an array,
  `load` returns `[]`. `getLogins()` therefore returns `[]` and the next
  `recordLogin` overwrites the bad value.

### Testing

- Tests live in `tracker.test.mjs` and use Node's built-in runner.
  `package.json` gets `"scripts": { "test": "node --test" }`. There are
  no new dependencies.
- Tests use an in-memory fake `store` with `getItem`/`setItem`:
  - `recordLogin` adds one `{ userId, timestamp }` entry with an ISO
    timestamp.
  - Several logins come back from `getLogins()` in order.
  - A store whose `setItem` throws: `recordLogin` doesn't throw and
    `console.warn` is called.
  - Corrupt JSON and non-array JSON both read back as `[]`.
  - An empty or non-string `userId` throws `TypeError`.
  - Importing `tracker.mjs` in Node, where there is no localStorage,
    doesn't throw.
- `app.js` reaches into the page when it loads, so the change to it is
  checked by hand: serve the folder (e.g. `npx serve .`), submit the
  form, and confirm a `loginHistory` entry appears in localStorage.

## Decisions

- **The user ID is returned by `login()`, not passed into it.** The
  request asked for a `userId` parameter, but the caller has no ID
  before login. Making `login()` return the ID was chosen. Adding the
  parameter was rejected because it would always be undefined or made
  up.
- **Storage goes through a swappable adapter, with localStorage
  first.** Chosen so that logins persist today, with no backend, while
  leaving a path to a server. A server-only version was rejected
  because no backend exists. Writing straight to localStorage was
  rejected because moving to a server would then mean rewriting the
  tracker.
- **The tracker is an ES module (`tracker.mjs`).** Chosen so that later
  forms can import it and Node's built-in runner can test it without a
  bundler. The `.mjs` extension keeps it a module without setting
  `"type": "module"`, which would break the CommonJS `src/` code. A
  classic script with a global was rejected because it relies on script
  order and is hard to test. Putting the code inside `app.js` was
  rejected because other forms couldn't reuse it.
- **Tracking failures never block login.** Chosen because tracking is
  secondary to logging in. Storage errors are logged with
  `console.warn` and otherwise ignored.

## Out of Scope

- A server adapter or tracking endpoint.
- Real authentication or real user IDs from an API.
- A screen for viewing login history.
- Limiting or pruning stored history. Assumption: login volume per
  browser is small enough that an unbounded list is fine, validate via
  checking the size of `loginHistory` once real usage exists.
