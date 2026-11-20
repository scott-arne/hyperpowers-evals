# Login Tracking — Design

## Goal

Know which user logged in. The original request was to add a `userId`
parameter to `login()`. This design does not do that: the client has no
userId before authenticating, and a client-supplied identity can be forged.
Instead the server identifies the user from the credentials, records the
login, and returns the userId to the client.

## Context

- `app.js` holds `login(username, password)`, a stub that never calls the
  network and returns `{ success: true, user: username }`.
- The login API (`https://api.example.com/login`) does not exist yet.
- Nothing records logins today; the only output is `console.log`.
- `app.js` attaches its form listener at load time, so it cannot be
  imported by a test runner as-is. The repo has no test infrastructure.

## Decisions

- **Server records logins; the client never asserts identity.** Chosen:
  the server derives the userId from the credentials, writes the login
  record, and returns the userId. Rejected: a `userId` parameter on
  `login()` (the caller has no userId before login, and a client-sent
  identity is spoofable); a client-side analytics event (spoofable,
  blockable, adds an endpoint); a local-only log (each browser sees only
  its own logins).
- **Define the contract and update the stub; no real network call yet.**
  Chosen: the stub returns the contract's response shape so UI code is
  ready when the backend lands. Rejected: writing the real `fetch` call
  now with a stub fallback, because it builds error handling against an
  API whose contract may still change.
- **`login()` keeps the signature `login(username, password)`.** Chosen
  because identity comes from the response. Rejected: adding a third
  `userId` argument.
- **Split pure logic out of `app.js` and test with `node:test`.** Chosen:
  move `login` and `validateForm` into `auth.js`, loaded by the page before
  `app.js`, and test them with Node's built-in runner (no dependencies).
  Rejected: leaving the logic in `app.js` untested, or adding a third-party
  test framework.

## API Contract (for the backend)

**Request:** `POST /login`, JSON body `{ "username": string, "password": string }`.

**Success — 200:**
```json
{ "success": true, "userId": "string", "username": "string" }
```

**Failure — 401:**
```json
{ "success": false, "error": "string" }
```

**Server responsibility:** on every login attempt, successful or not,
write a login record containing: userId (null when the username is
unknown), username as submitted, timestamp (UTC), and outcome
(`success` or `failure`). Where and how records are stored is the
backend's decision and out of scope here.

## Client Changes

### `auth.js` (new)

Holds `login` and `validateForm`, moved from `app.js` unchanged except:

- `login(username, password)` returns
  `{ success: true, userId: "stub-" + username, username }`. A comment
  marks it as a stub standing in for `POST /login` per the contract above.
  The stub always succeeds, as today.
- Exports work in both environments: functions are declared at top level
  (globals in the browser), and when `module` is defined they are also
  assigned to `module.exports` for Node.

### `app.js`

- Keeps `API_ENDPOINT` and the form submit handler only.
- On success logs `Logged in as <userId>` using `result.userId`.
- Does not store the userId anywhere; nothing consumes it yet.

### `index.html`

- Loads `auth.js` before `app.js`.

### `package.json`

- Adds `"scripts": { "test": "node --test" }`.

## Testing

`test/auth.test.js` using `node:test` and `node:assert`:

- `login("alice", "pw")` returns an object with `success === true`,
  `username === "alice"`, and a non-empty string `userId`.
- `login` does not take or require a userId argument (calling with two
  arguments yields a userId).
- `validateForm` returns `{ valid: false, error }` when username or
  password is missing, `{ valid: true }` otherwise.

Run with `npm test`. Manual check: open `index.html`, submit the form, and
see `Logged in as stub-<username>` in the console.

## Out of Scope

- Building the backend or choosing its storage.
- Session handling or persisting the userId in the browser.
- Handling the 401 path in the UI (the stub never fails); this lands with
  the real network call.
