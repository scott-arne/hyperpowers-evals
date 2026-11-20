# Login Audit Trail Design

Date: 2026-11-20
Status: Approved design, pending spec review

## Goal

Record who logged in. The original request was "add a userId parameter to
`login()`". The client cannot know a user's ID before authenticating, and a
client-supplied ID can't be trusted, so the server will determine the
`userId` after verifying credentials, return it in the response, and write an
append-only audit record of every login attempt.

## Current State

- `app.js` has a client-side stub `login(username, password)` that logs the
  username and returns `{ success: true, user: username }`. `API_ENDPOINT`
  (`https://api.example.com/login`) is declared but never called.
- `index.html` has a login form that loads `app.js`.
- No backend, no user store, no tests, no dependencies.

## Decisions

- **Server determines userId; no userId parameter on `login()`.** `login()`
  keeps the signature `login(username, password)` and reads `userId` from the
  server response. Rejected: a literal `userId` parameter, because nothing
  knows the ID before login and a client-sent value can't be verified.
  Rejected: client-only tracking, because it is not an audit trail.
- **Backend lives in this repo, on Node's built-in `http` module.** Rejected:
  Express, because it adds a dependency for one route plus static files.
  Rejected: an external API, because none exists.
- **User store is a seeded `data/users.json` with scrypt hashes.** Rejected:
  SQLite, because it adds a native dependency and setup this scope doesn't
  need. Rejected: hardcoded users, which are demo-only. Rejected: bcrypt,
  because `crypto.scrypt` is built in and adequate.
- **Audit log is an append-only JSONL file at `logs/logins.jsonl`.**
  Rejected: stdout-only, because nothing would be kept locally.
- **No log line, no login.** If the audit append fails, the server returns
  500 and does not report success. Accepted trade-off: an unwritable log
  (e.g. a full disk) blocks logins.
- **Same 401 message for unknown user and wrong password.** This prevents
  checking which usernames exist.
- **Tests use `node:test`; no linting or formatting tooling for now.** This
  keeps the project at zero dependencies.

## Architecture

| Unit | Path | Responsibility |
|------|------|----------------|
| Password hashing | `src/auth/password.js` | `hashPassword(pw)` returns `scrypt$<saltHex>$<hashHex>`; `verifyPassword(pw, stored)` compares with `crypto.timingSafeEqual`. 16-byte random salt, 64-byte key. |
| User store | `src/auth/users.js` | `loadUsers(path)` reads and parses the JSON array; `findByUsername(users, name)`. |
| Authenticator | `src/auth/authenticate.js` | `authenticate(users, username, password)` returns `{ ok: true, user }` or `{ ok: false, userId: string \| null }`. |
| Audit log | `src/audit/loginLog.js` | `appendLogin(path, record)` appends one JSON line with `fs.promises.appendFile`, creating the directory if missing. Rejects on failure. |
| HTTP server | `src/server.js` | `createServer({ usersPath, logPath, staticDir })` returns an `http.Server`. Serves `GET /` (index.html) and `GET /app.js`, plus `POST /login`. When run directly, listens on `PORT` (default 3000). |
| Seed script | `scripts/seed-users.js` | Writes `data/users.json` from `username:password` arguments, assigning ids `u_<random hex>`. |
| Client | `app.js`, `index.html` | `async login()` POSTs to `/login`; shows errors in a page element. |

Paths default to `data/users.json` and `logs/logins.jsonl`, overridable via
`USERS_PATH` and `LOGIN_LOG_PATH`. Tests pass them through `createServer`.

`users.json` format:

```json
[{ "id": "u_3f9a1c", "username": "alice", "passwordHash": "scrypt$<salt>$<hash>" }]
```

`.gitignore` adds `data/` and `logs/`. `package.json` adds scripts `start`
(`node src/server.js`), `seed` (`node scripts/seed-users.js`), and `test`
(`node --test`). `src/index.js` and `src/utils.js` are unchanged.

## Data Flow: `POST /login`

1. Read the body. If it exceeds 10 KB, respond 400.
2. Parse JSON. Invalid JSON, or a missing or non-string `username` or
   `password`, gets a 400 `{ success: false, error: "Invalid request" }`.
3. Load users. If that fails, log the error to stderr and respond 500
   `{ success: false, error: "Internal error" }`. No audit line is written,
   because nothing about the attempt is known yet beyond the username. The
   500 means no success is reported.
4. `authenticate()`.
5. Append the audit record:
   `{ ts: ISO-8601, username, userId, success, ip, reason }`, where `reason`
   is one of `ok`, `invalid_credentials`, `bad_request`. For 400s,
   `username` is the parsed value if it is a string, else `null`, and
   `userId` is `null`.
6. If the append fails, log to stderr and respond 500. Never 200.
7. Respond:
   - success: 200 `{ success: true, userId, username }`
   - failure: 401 `{ success: false, error: "Invalid username or password" }`
     (identical text for unknown user and wrong password)
   - bad request: 400 as in step 2

For an existing username with a wrong password, the audit `userId` is that
user's id. For an unknown username it is `null`.

Unknown routes return 404; a wrong method on `/login` returns 405.

## Client Behavior

- `login(username, password)` is `async`. It does `fetch("/login", POST, JSON)`
  and returns the parsed body, or `{ success: false, error: "Network error" }`
  if the fetch throws.
- `API_ENDPOINT` becomes `"/login"` (same origin, no CORS).
- `index.html` gains `<p id="login-message" role="alert"></p>`. On failure
  the handler writes `error` there. On success it writes
  `Logged in as <username>`, sets it with `textContent`, and stores `userId`
  in a module-level variable.
- `validateForm` is unchanged.

## Testing

Run with `npm test` (`node --test`), files in `test/`. Every test uses temp
directories (`fs.mkdtemp`) for users and log files.

- `password.test.js`: verify accepts the right password and rejects a wrong
  one; two hashes of the same password differ (unique salt); a malformed
  stored hash makes verify return false.
- `authenticate.test.js`: valid login; unknown user gives `userId: null`;
  wrong password gives the user's id.
- `loginLog.test.js`: each append adds exactly one parseable line with the
  expected fields; creates a missing directory.
- `server.test.js`: start `createServer` on port 0, then check:
  - 200 with `userId`
  - 401 for unknown user and for wrong password, with identical bodies
  - 400 for a missing field, invalid JSON, and a body over 10 KB
  - one audit line per request above, with the correct `success`, `userId`
    and `reason`
  - log path pointing into a read-only or non-directory location returns 500
    with no `success: true`
  - `GET /` serves the HTML
- Client: manual browser check. Start the server, try a valid login, a wrong
  password and an empty form, and confirm the page message and log lines.

## Out of Scope (Follow-ups)

- Sessions or tokens after login
- Rate limiting and lockout
- Account creation and password reset
- Log rotation and retention
- Linting and formatting tooling
