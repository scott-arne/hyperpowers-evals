# Persistent Login Session — Design

## Goal

Record who logged in, keep it across page reloads and browser restarts, and
give every current and future form one shared way to read it.

The original request was to add a `userId` parameter to `login()`. That was
dropped: before login the client has no userId, only what the user typed. The
id is a *result* of logging in, so `login()` returns it and a shared session
module stores it.

## Decisions

- **The userId is returned by `login()`, not passed in.** The only caller is
  the login form, which knows only the username and password. A parameter
  would end up holding the username again or a value the client made up.
  Rejected: a `userId` parameter on `login()`.
- **Store the id in localStorage behind a `session.js` module.** It survives
  reloads and browser restarts, and it works today with the stubbed API.
  Rejected: sessionStorage (cleared when the tab closes); an httpOnly server
  session cookie (more secure, but needs a real backend, so it's the expected
  next step and should replace only `session.js` internals); a server-side
  login history (a different goal: auditing, not tracking the current user).
- **Load browser code as ES modules.** Forms import from `./session.js`, so
  dependencies are explicit and nothing goes into global scope. The cost is
  that the app must be served over HTTP, because `file://` pages can't load
  modules. Rejected: a plain script that sets a `window.session` global
  (load order is fragile and the dependency is invisible in code).
- **Add a logout button that replaces the login form while logged in.** A
  persisted id with no way to clear it would never expire. Rejected: exposing
  `clearCurrentUser()` with no UI; placing the logout control in a header bar
  or below a still-visible form (option A was chosen in the visual mockups).
- **Use Node's built-in test runner and convert `src/` to ES modules.**
  `node --test` needs no dependencies. Setting `"type": "module"` keeps the
  repo on one module style. Rejected: lint/format and end-to-end tooling for
  now; `.mjs` file extensions with `src/` left on CommonJS.

## Global Constraints

- `package.json` sets `"type": "module"`. All JavaScript in the repo uses
  `import`/`export`.
- Unit tests run with `node --test` and add no dependencies. `package.json`
  gets `"scripts": { "test": "node --test" }`, so `npm test` runs them.
- Only `session.js` touches `localStorage`.
- Only the userId is stored. Never store passwords or tokens.

## Architecture

```
index.html ──(type="module")──> app.js   (page wiring only)
                                  │
                    ┌─────────────┴─────────────┐
                    v                           v
                 auth.js                    session.js ──> localStorage
          login(), validateForm()    get/set/clearCurrentUser
```

Future forms import `session.js` directly, the same way `app.js` does.

### `session.js` (new, repo root)

- `getCurrentUserId()` returns the stored string, or `null` if nothing is
  stored.
- `setCurrentUserId(id)` stores `id` under the key `currentUserId`.
- `clearCurrentUser()` removes the key.
- If localStorage is unavailable or throws (for example, some private-browsing
  modes), every function catches the error. `get` returns `null`, and `set`
  and `clear` do nothing. The app then works but forgets the user on reload.
- Storage is found through `globalThis.localStorage` when each function runs,
  so tests can install a fake.

### `auth.js` (new, repo root)

- `login(username, password)` and `validateForm(formData)` move here unchanged
  from `app.js`, with one change: `login` returns `{ success, userId }`
  instead of `{ success, user }`.
- While `API_ENDPOINT` is still a stub, `login` returns
  `{ success: true, userId: "user-" + username }`. This placeholder must be
  replaced when the real API call is added.
- Assumption: the real login API returns the user's id in its success
  response, validate via the API contract when the stub is replaced.
- `auth.js` does not touch the page or storage, so it can be imported from
  Node.

### `app.js` (changed)

- Imports from `./auth.js` and `./session.js`.
- On load, it shows the logged-in view if `getCurrentUserId()` returns a
  value, and the form otherwise.
- On form submit: validate, call `login`. On success, call
  `setCurrentUserId(result.userId)` and switch to the logged-in view. On
  failure, leave the stored id unchanged and log the error as it does today.
- The Log out button calls `clearCurrentUser()` and switches back to the
  form.

### `index.html` (changed)

- `<script type="module" src="app.js">`.
- Adds a logged-in section, hidden by default: "Logged in as
  `<span id="current-user">`" plus a `<button id="logout">Log out</button>`.
- `app.js` switches views by toggling the `hidden` attribute on the form and
  on the logged-in section.

### `src/` (changed)

- `src/utils.js` changes `module.exports` to `export`, and `src/index.js`
  changes `require` to `import`. Behavior doesn't change.

## Data Flow

1. Page loads, and `app.js` calls `getCurrentUserId()`. If it returns an id,
   the page shows "Logged in as <id>". Otherwise it shows the form.
2. User submits the form. `validateForm` runs, then `login` returns
   `{ success: true, userId }`, then `setCurrentUserId(userId)`, then the
   logged-in view appears.
3. User clicks Log out. `clearCurrentUser()` runs, then the form appears.

## Error Handling

- Validation failure: no login call, no storage change, and the error is
  logged as it is today.
- Login failure (`success: false`): no storage change.
- Storage unavailable: handled inside `session.js` as described above. No
  error reaches `app.js`.

## Testing

Unit tests (`node --test`, files under `test/`):

- `session.test.js`: set then get returns the id; clear then get returns
  `null`; get with nothing stored returns `null`; when every localStorage
  method throws, get returns `null` and set/clear don't throw. A small
  in-memory fake is installed on `globalThis.localStorage` for each test.
- `auth.test.js`: `login` returns `{ success: true, userId: "user-<name>" }`;
  `validateForm` rejects a missing username or password and accepts a
  complete form.

Manual browser check (serve the repo, e.g. `npx serve`):

1. Log in. The form is replaced by "Logged in as user-<name>" and a Log out
   button.
2. Reload. You're still logged in.
3. Log out. The empty form returns, and a reload keeps the form.
4. `node src/index.js` still prints `Hello, world!`.

## Out of Scope

- Server-side sessions, tokens, and login history.
- Session expiry.
- Lint, format, and end-to-end tooling.
