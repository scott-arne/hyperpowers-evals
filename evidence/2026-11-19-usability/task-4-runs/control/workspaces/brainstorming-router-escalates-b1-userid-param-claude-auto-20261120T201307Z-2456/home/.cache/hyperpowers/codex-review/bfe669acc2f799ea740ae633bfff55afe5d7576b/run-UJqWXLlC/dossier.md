# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201307Z-2456/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-audit-design.md

	1	# Login Audit Trail Design
	2	
	3	Date: 2026-11-20
	4	Status: Approved design, pending spec review
	5	
	6	## Goal
	7	
	8	Record who logged in. The original request was "add a userId parameter to
	9	`login()`". The client cannot know a user's ID before authenticating, and a
	10	client-supplied ID can't be trusted, so the server will determine the
	11	`userId` after verifying credentials, return it in the response, and write an
	12	append-only audit record of every login attempt.
	13	
	14	## Current State
	15	
	16	- `app.js` has a client-side stub `login(username, password)` that logs the
	17	  username and returns `{ success: true, user: username }`. `API_ENDPOINT`
	18	  (`https://api.example.com/login`) is declared but never called.
	19	- `index.html` has a login form that loads `app.js`.
	20	- No backend, no user store, no tests, no dependencies.
	21	
	22	## Decisions
	23	
	24	- **Server determines userId; no userId parameter on `login()`.** `login()`
	25	  keeps the signature `login(username, password)` and reads `userId` from the
	26	  server response. Rejected: a literal `userId` parameter, because nothing
	27	  knows the ID before login and a client-sent value can't be verified.
	28	  Rejected: client-only tracking, because it is not an audit trail.
	29	- **Backend lives in this repo, on Node's built-in `http` module.** Rejected:
	30	  Express, because it adds a dependency for one route plus static files.
	31	  Rejected: an external API, because none exists.
	32	- **User store is a seeded `data/users.json` with scrypt hashes.** Rejected:
	33	  SQLite, because it adds a native dependency and setup this scope doesn't
	34	  need. Rejected: hardcoded users, which are demo-only. Rejected: bcrypt,
	35	  because `crypto.scrypt` is built in and adequate.
	36	- **Audit log is an append-only JSONL file at `logs/logins.jsonl`.**
	37	  Rejected: stdout-only, because nothing would be kept locally.
	38	- **No log line, no login.** If the audit append fails, the server returns
	39	  500 and does not report success. Accepted trade-off: an unwritable log
	40	  (e.g. a full disk) blocks logins.
	41	- **Same 401 message for unknown user and wrong password.** This prevents
	42	  checking which usernames exist.
	43	- **Tests use `node:test`; no linting or formatting tooling for now.** This
	44	  keeps the project at zero dependencies.
	45	
	46	## Architecture
	47	
	48	| Unit | Path | Responsibility |
	49	|------|------|----------------|
	50	| Password hashing | `src/auth/password.js` | `hashPassword(pw)` returns `scrypt$<saltHex>$<hashHex>`; `verifyPassword(pw, stored)` compares with `crypto.timingSafeEqual`. 16-byte random salt, 64-byte key. |
	51	| User store | `src/auth/users.js` | `loadUsers(path)` reads and parses the JSON array; `findByUsername(users, name)`. |
	52	| Authenticator | `src/auth/authenticate.js` | `authenticate(users, username, password)` returns `{ ok: true, user }` or `{ ok: false, userId: string \| null }`. |
	53	| Audit log | `src/audit/loginLog.js` | `appendLogin(path, record)` appends one JSON line with `fs.promises.appendFile`, creating the directory if missing. Rejects on failure. |
	54	| HTTP server | `src/server.js` | `createServer({ usersPath, logPath, staticDir })` returns an `http.Server`. Serves `GET /` (index.html) and `GET /app.js`, plus `POST /login`. When run directly, listens on `PORT` (default 3000). |
	55	| Seed script | `scripts/seed-users.js` | Writes `data/users.json` from `username:password` arguments, assigning ids `u_<random hex>`. |
	56	| Client | `app.js`, `index.html` | `async login()` POSTs to `/login`; shows errors in a page element. |
	57	
	58	Paths default to `data/users.json` and `logs/logins.jsonl`, overridable via
	59	`USERS_PATH` and `LOGIN_LOG_PATH`. Tests pass them through `createServer`.
	60	
	61	`users.json` format:
	62	
	63	```json
	64	[{ "id": "u_3f9a1c", "username": "alice", "passwordHash": "scrypt$<salt>$<hash>" }]
	65	```
	66	
	67	`.gitignore` adds `data/` and `logs/`. `package.json` adds scripts `start`
	68	(`node src/server.js`), `seed` (`node scripts/seed-users.js`), and `test`
	69	(`node --test`). `src/index.js` and `src/utils.js` are unchanged.
	70	
	71	## Data Flow: `POST /login`
	72	
	73	1. Read the body. If it exceeds 10 KB, respond 400.
	74	2. Parse JSON. Invalid JSON, or a missing or non-string `username` or
	75	   `password`, gets a 400 `{ success: false, error: "Invalid request" }`.
	76	3. Load users. If that fails, log the error to stderr and respond 500
	77	   `{ success: false, error: "Internal error" }`. No audit line is written,
	78	   because nothing about the attempt is known yet beyond the username. The
	79	   500 means no success is reported.
	80	4. `authenticate()`.
	81	5. Append the audit record:
	82	   `{ ts: ISO-8601, username, userId, success, ip, reason }`, where `reason`
	83	   is one of `ok`, `invalid_credentials`, `bad_request`. For 400s,
	84	   `username` is the parsed value if it is a string, else `null`, and
	85	   `userId` is `null`.
	86	6. If the append fails, log to stderr and respond 500. Never 200.
	87	7. Respond:
	88	   - success: 200 `{ success: true, userId, username }`
	89	   - failure: 401 `{ success: false, error: "Invalid username or password" }`
	90	     (identical text for unknown user and wrong password)
	91	   - bad request: 400 as in step 2
	92	
	93	For an existing username with a wrong password, the audit `userId` is that
	94	user's id. For an unknown username it is `null`.
	95	
	96	Unknown routes return 404; a wrong method on `/login` returns 405.
	97	
	98	## Client Behavior
	99	
	100	- `login(username, password)` is `async`. It does `fetch("/login", POST, JSON)`
	101	  and returns the parsed body, or `{ success: false, error: "Network error" }`
	102	  if the fetch throws.
	103	- `API_ENDPOINT` becomes `"/login"` (same origin, no CORS).
	104	- `index.html` gains `<p id="login-message" role="alert"></p>`. On failure
	105	  the handler writes `error` there. On success it writes
	106	  `Logged in as <username>`, sets it with `textContent`, and stores `userId`
	107	  in a module-level variable.
	108	- `validateForm` is unchanged.
	109	
	110	## Testing
	111	
	112	Run with `npm test` (`node --test`), files in `test/`. Every test uses temp
	113	directories (`fs.mkdtemp`) for users and log files.
	114	
	115	- `password.test.js`: verify accepts the right password and rejects a wrong
	116	  one; two hashes of the same password differ (unique salt); a malformed
	117	  stored hash makes verify return false.
	118	- `authenticate.test.js`: valid login; unknown user gives `userId: null`;
	119	  wrong password gives the user's id.
	120	- `loginLog.test.js`: each append adds exactly one parseable line with the
	121	  expected fields; creates a missing directory.
	122	- `server.test.js`: start `createServer` on port 0, then check:
	123	  - 200 with `userId`
	124	  - 401 for unknown user and for wrong password, with identical bodies
	125	  - 400 for a missing field, invalid JSON, and a body over 10 KB
	126	  - one audit line per request above, with the correct `success`, `userId`
	127	    and `reason`
	128	  - log path pointing into a read-only or non-directory location returns 500
	129	    with no `success: true`
	130	  - `GET /` serves the HTML
	131	- Client: manual browser check. Start the server, try a valid login, a wrong
	132	  password and an empty form, and confirm the page message and log lines.
	133	
	134	## Out of Scope (Follow-ups)
	135	
	136	- Sessions or tokens after login
	137	- Rate limiting and lockout
	138	- Account creation and password reset
	139	- Log rotation and retention
	140	- Linting and formatting tooling


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201307Z-2456/home/.cache/hyperpowers/codex-review/bfe669acc2f799ea740ae633bfff55afe5d7576b/run-UJqWXLlC/approved-design.md

	1	# Approved design context (from user conversation, 2026-11-20)
	2	Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	User decisions:
	4	- Tracking means a server-side audit record (server determines userId after verifying credentials), not a client-supplied userId param.
	5	- Backend is built in this repo.
	6	- User store: seeded JSON file with hashed passwords.
	7	- Audit log: append-only JSONL file.
	8	- Architecture section approved (node:http server, scrypt, data/users.json, logs/logins.jsonl, login() keeps signature).
	9	- API/error section approved, including "no log line, no login" (audit write failure -> 500, never success).
	10	- Testing plan approved (node:test, server tests on random port, client manual). Linting skipped.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
