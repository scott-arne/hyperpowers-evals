# User Session: Persisted userId — Design

## Goal

Record who logged in. After a successful login the app saves the user's
userId in the browser so it survives reloads and browser restarts, and any
part of the app (including forms that do not exist yet) can read it.

## Scope

In scope:

- A shared `session.js` script with `setUserId`, `getUserId`, `clearUserId`.
- `login()` in `app.js` returns a `userId`; the submit handler saves it.
- `index.html` loads `session.js` before `app.js`.
- Unit tests for `session.js` with Node's built-in test runner.

Out of scope:

- A logout button or any other visible UI change.
- Attaching the userId to outgoing requests.
- A real login API call (`login()` stays a stub).
- Sending login events to an analytics or tracking service.

## Architecture

The page loads plain `<script>` tags with no bundler. `session.js` is one
more such script, loaded before `app.js`. It defines its three functions,
attaches them to a single global object `window.Session`, and, when
`module.exports` exists (Node), exports the same object so tests can load
it with `require`.

```
index.html
  ├─ <script src="session.js">  → window.Session = { setUserId, getUserId, clearUserId }
  └─ <script src="app.js">      → login() → Session.setUserId(result.userId)
```

Later forms read the current user with `Session.getUserId()`.

## Components

### `session.js`

Storage key: the string `"userId"` in `localStorage`, held in one constant.

- `setUserId(id)`
  - If `id` is `null`, `undefined`, or an empty string after `String(id).trim()`,
    it throws `Error("setUserId: id is required")` and stores nothing.
  - Otherwise stores `String(id)` under the key.
  - If `localStorage` throws (private mode, quota, disabled storage), it
    catches the error, calls `console.warn` with a message naming the
    failure, and returns normally.
- `getUserId()`
  - Returns the stored string, or `null` when nothing is stored.
  - If `localStorage` throws, warns and returns `null`.
- `clearUserId()`
  - Removes the key. If `localStorage` throws, warns and returns normally.

`session.js` reads `localStorage` from the global scope at call time, not
at load time, so tests can install a fake before each call.

### `app.js`

- `login(username, password)` keeps its signature. Its return value becomes
  `{ success: true, user: username, userId: <string> }`.
- Until a real API exists, the stub derives the userId from the username
  as `"user-" + username`, with a comment that the server's id replaces it.
- In the submit handler, when `result.success` is true, call
  `Session.setUserId(result.userId)` and log
  `console.log("Logged in userId:", result.userId)`.
- An empty username never reaches `login()` because `validateForm` already
  rejects it, so `setUserId` does not throw on the form path.

### `index.html`

Add `<script src="session.js"></script>` immediately before the existing
`<script src="app.js"></script>`. No other change.

## Data flow

1. User submits the form.
2. `validateForm` passes.
3. `login()` returns `{ success, user, userId }`.
4. Handler calls `Session.setUserId(userId)` → `localStorage["userId"]`.
5. Any later script calls `Session.getUserId()` to read it, or
   `Session.clearUserId()` to remove it.

## Error handling

- Storage unavailable: warn, keep going. Login still succeeds; the userId
  is simply not persisted, and `getUserId()` returns `null`.
- Empty id passed to `setUserId`: throw, because that is a programming
  error and saving `"undefined"` would make a wrong user look logged in.

## Testing

- Runner: `node --test`, wired up as `"test": "node --test"` in
  `package.json`. No new dependencies.
- Test file: `test/session.test.js`. Before each test it installs a fake
  `globalThis.localStorage` (an object backed by a `Map` with `getItem`,
  `setItem`, `removeItem`).
- Cases:
  - `getUserId()` returns `null` when nothing is stored.
  - `setUserId("u1")` then `getUserId()` returns `"u1"`.
  - `setUserId(42)` stores and returns `"42"`.
  - `clearUserId()` after a set makes `getUserId()` return `null`.
  - `setUserId("")`, `setUserId("  ")`, `setUserId(null)`, and
    `setUserId(undefined)` each throw and leave storage unchanged.
  - With a fake whose methods throw, `setUserId`, `getUserId`, and
    `clearUserId` do not throw, `getUserId` returns `null`, and
    `console.warn` is called.
- Manual check: open `index.html`, submit the form, and confirm
  `localStorage.userId` in devtools equals `"user-<username>"`.

## Decisions

- **Persist in `localStorage`, kept until cleared.** Chosen over
  `sessionStorage`, which drops the id when the tab closes and hides it from
  new tabs, and over a cookie, which only pays off if the server must read
  it. Accepted cost: on a shared computer the id stays until something calls
  `clearUserId()`.
- **The userId comes from the login result, not a new `login()` parameter.**
  The only caller has no userId before login; the server is the source.
  Rejected: an optional third parameter (always `null` from the form) and a
  userId form field (user-typed, so untrustworthy for tracking).
- **A global `window.Session` object, not ES modules.** The page uses plain
  scripts; switching to `type="module"` would change how every script loads
  for no present need. Rejected for now; easy to convert later.
- **Read-only API for other forms.** `getUserId()` only; no helper that
  attaches the id to requests, since no real requests exist yet.
- **`clearUserId()` without a logout button.** Gives future logout code a
  hook without changing what users see.
- **Storage failures warn instead of throwing.** Login must keep working in
  private mode or with storage disabled.
- **Stub userId is `"user-" + username`.** Assumption: the real API will
  return a string userId in its login response, validate via the API
  contract when the real endpoint is wired up.
