# Login user tracking

## Goal

After a successful login, the page records which user logged in, so other code
on the page can ask for the current user's ID.

## Decisions

- **The user ID comes back from `login()`, not in as a parameter.** `login(username, password)`
  keeps its signature and returns `{ success, userId }`. The request originally asked
  for a `userId` parameter. We rejected that because the form only collects a username
  and password, so the caller has no ID before login, and an ID supplied by the
  browser can't be trusted to say who logged in. We also rejected recording the
  username instead, because usernames may change and won't match IDs in other systems.
- **The current user ID is kept in `sessionStorage`.** Under the key `currentUserId`.
  We rejected an audit endpoint because there's no real backend yet and the browser
  isn't a trustworthy source for audit data. We rejected console-only logging because
  it keeps nothing. We rejected server-side-only tracking because that backend isn't in this repo.
- **The new logic goes in `src/session.js` and is tested with `node:test`.** Keeping it in
  `app.js` was rejected because `app.js` attaches to the page as soon as it loads,
  so Node can't load it for tests. `node:test` adds no dependencies.

## Design

### `src/session.js` (new)

Works both as a browser script and as a Node module: it defines its functions at
the top level, and at the end it exports them with
`if (typeof module !== "undefined") module.exports = { ... }`.

- `login(username, password)`: the existing stub moves here unchanged, except it
  returns `{ success: true, user: username, userId: "user-" + username }`. A
  comment marks the ID as a placeholder until the real API at `API_ENDPOINT`
  returns one. `API_ENDPOINT` moves here along with it.
- `setCurrentUserId(id)`: calls `sessionStorage.setItem("currentUserId", id)`.
- `getCurrentUserId()`: returns `sessionStorage.getItem("currentUserId")`, which
  is `null` if nothing is stored.

`sessionStorage` is looked up when each function is called (as
`globalThis.sessionStorage`), not when the file loads, so tests can install a
fake before each call.

### `app.js`

- Remove `login` and `API_ENDPOINT`, since they now live in `src/session.js`.
- In the submit handler, after `login()` returns `success: true`, call
  `setCurrentUserId(result.userId)`. On a failed login, nothing is stored.
- `validateForm` doesn't change.

### `index.html`

Load `src/session.js` before `app.js`:

```html
<script src="src/session.js"></script>
<script src="app.js"></script>
```

### `package.json`

Add `"scripts": { "test": "node --test" }`.

## Error handling

The stub can't fail today. If `login()` returns `success: false` or leaves out
`userId`, the handler stores nothing. If `sessionStorage` throws (for example,
because storage is disabled), the handler lets the error reach the console. We
don't swallow it.

## Testing

`test/session.test.js`, run with `npm test`. Each test installs a fresh
in-memory `globalThis.sessionStorage` fake.

1. `login("alice", "pw")` returns `success: true` and `userId: "user-alice"`.
2. Before anything is stored, `getCurrentUserId()` returns `null`.
3. After `setCurrentUserId("user-alice")`, `getCurrentUserId()` returns `"user-alice"`.

Check by hand: open `index.html`, submit the form with both fields filled in,
and confirm `sessionStorage.currentUserId` is set in devtools. Submit with an
empty field and confirm nothing is stored.

## Out of scope

Logout or clearing the ID, a login history, and server-side auditing.
