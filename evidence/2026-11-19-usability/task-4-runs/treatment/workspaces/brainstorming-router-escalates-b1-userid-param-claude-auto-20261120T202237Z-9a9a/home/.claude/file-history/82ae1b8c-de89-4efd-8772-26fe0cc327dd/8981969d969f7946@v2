# Session userId Design

Date: 2026-11-20
Status: Approved in chat, pending spec review

## Goal

Record which user is logged in so that any part of the webapp, including forms
that do not exist yet, can read the current user's ID. The ID persists across
page reloads and browser restarts until logout.

## Context

The webapp is `index.html` plus `app.js`, loaded with a classic `<script>` tag.
There is no bundler, no backend, and no test runner. `login(username, password)`
in `app.js` is a stub that returns `{ success: true, user: username }` and is
called from the `#login-form` submit handler after `validateForm` passes.

The original request was to add a `userId` parameter to `login()`. That was
rejected (see Decisions): the caller has no userId before login, and a
client-supplied one cannot be trusted.

## Decisions

- **userId comes from the login result, not a parameter.** `login(username,
  password)` keeps its signature and returns `userId` alongside `success` and
  `user`. Rejected: `login(username, password, userId)`, because the submit
  handler runs before authentication and has no trustworthy source for an ID.
  Any client-supplied ID could be set to anything.
- **Persist in localStorage until logout.** Rejected: sessionStorage (cleared
  when the tab closes, more re-logins than wanted) and a server-issued HttpOnly
  session cookie (secure, but needs a backend this repo does not have).
- **Store the ID only, no login history.** Rejected: console logging of login
  events (not a real record) and a POST to a tracking endpoint (no endpoint
  exists, and the payload is unagreed).
- **A standalone `session.js` classic script exposing a `Session` global.**
  Rejected: ES modules (browsers refuse modules over `file://`, which changes
  how the app is run) and inlining the functions in `app.js` (other forms could
  not reuse them without depending on `app.js`).

## Design

### `session.js` (new, repo root beside `app.js`)

Storage key: `"session.userId"`.

| Function | Behavior |
|----------|----------|
| `Session.setUserId(id)` | Throws `TypeError` if `id` is not a non-empty string. Otherwise writes `id` to localStorage under the key. If the storage write throws, the error is swallowed and the function returns normally. |
| `Session.getUserId()` | Returns the stored string, or `null` when nothing is stored, the stored value is an empty string, or storage access throws. |
| `Session.clearUserId()` | Removes the key. If storage access throws, the error is swallowed. |

Storage is resolved at call time from `globalThis.localStorage`, so tests can
install a fake before calling. Accessing `globalThis.localStorage` itself can
throw in some browsers when storage is blocked; that access is inside the same
try/catch as the read or write.

Export: in the browser the file assigns `globalThis.Session`. When
`typeof module !== "undefined" && module.exports` is true (Node), it also sets
`module.exports = Session`. No other globals are created; the implementation is
wrapped in an IIFE.

Failure stance: storage failures degrade to "logged out" rather than breaking the
login form. Invalid input to `setUserId` is a programming error and throws.

### `app.js` (modified)

- `login(username, password)`: signature unchanged. The stub returns
  `{ success: true, user: username, userId: "user-" + username }`. The
  placeholder `userId` is replaced by the real API's value when the API exists.
- Submit handler: after `const result = login(...)`, if `result.success` is
  true, call `Session.setUserId(result.userId)`. The existing
  `console.log("Login result:", result)` stays.
- New `logout()` function: calls `Session.clearUserId()`. No UI calls it yet.

### `index.html` (modified)

Add `<script src="session.js"></script>` immediately before the existing
`<script src="app.js"></script>`.

### Testing

- `package.json` gains `"scripts": { "test": "node --test" }`. No new
  dependencies.
- New `test/session.test.js` using `node:test` and `node:assert`. Before each
  test it installs a fresh in-memory fake on `globalThis.localStorage`
  (`getItem`, `setItem`, `removeItem`). Because `session.js` resolves storage
  at call time, one `require` serves all tests.
- Cases:
  1. `getUserId()` returns `null` when nothing is stored.
  2. `setUserId("u1")` then `getUserId()` returns `"u1"`.
  3. `clearUserId()` after a set makes `getUserId()` return `null`.
  4. `setUserId("")`, `setUserId(null)`, and `setUserId(42)` each throw
     `TypeError`.
  5. With a fake whose methods throw, `setUserId("u1")` and `clearUserId()` do
     not throw, and `getUserId()` returns `null`.
  6. With `globalThis.localStorage` deleted, `getUserId()` returns `null`.
- `app.js` is not unit tested: it touches the DOM at load time and this spec
  adds no DOM test harness. Its change is checked by hand: open `index.html`,
  submit the form, and confirm `localStorage["session.userId"]` is
  `"user-<username>"`.

## Out of Scope

- Login history or audit trail.
- A logout button or any UI that calls `logout()`.
- A backend, a real login API, or server-issued tokens or cookies.
- Using the userId in any form other than login.

## Security Note

A userId in localStorage is an identifier, not a credential: any script on the
page can read or change it. Nothing may treat it as proof of identity for
authorization. Real authentication needs a server-issued token or HttpOnly
cookie, which is a follow-up once a backend exists.
