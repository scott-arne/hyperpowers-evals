# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T202154Z-c5da/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-tracking-design.md

	1	# Login Tracking and Shared Session — Design
	2	
	3	Date: 2026-11-20
	4	Status: Approved in chat, pending spec review
	5	
	6	## Goal
	7	
	8	Record who logged in, in a place that can be trusted, and give every form in
	9	the app (current and future) two shared capabilities: knowing the current
	10	user's `userId`, and reporting its own events to the server.
	11	
	12	The original request was "add a userId parameter to login()". That was
	13	rejected during design: the login form has no userId when it calls `login()`,
	14	and a userId supplied by the browser could be forged. The userId instead comes
	15	back from the server's login response.
	16	
	17	## Decisions
	18	
	19	- **The server records login events, not the browser.** `POST /login` writes
	20	  the "user X logged in at T" record when it verifies credentials and returns
	21	  the `userId`. Rejected: having the frontend call `track('login')` after a
	22	  successful login, because a browser-sent record can be forged and is lost
	23	  when the request fails, the tab closes, or a blocker drops it.
	24	- **`userId` is returned by login, not passed into it.** Rejected: adding a
	25	  `userId` parameter to `login()`, because the caller has no userId before
	26	  authenticating and a client-supplied id cannot be trusted.
	27	- **Session lives in sessionStorage.** It survives reloads and navigation
	28	  within a tab and clears when the tab closes. Rejected: localStorage (needs a
	29	  logout flow, lingers on shared machines) and in-memory only (other pages
	30	  can't see who is logged in).
	31	- **Three ES modules: `session.js`, `tracking.js`, `auth.js`.** Loaded through
	32	  `<script type="module">`, no build step. Rejected: one combined auth module,
	33	  because forms that only want `track()` would depend on login code.
	34	- **Tests use Node's built-in runner with injected dependencies.** `node --test`
	35	  adds no dependencies; modules accept optional `fetch`/storage arguments
	36	  that default to browser globals. Rejected: adding Jest/Vitest plus a DOM
	37	  environment, which is heavier than this code needs.
	38	- **Frontend moves into `web/` with its own `package.json` (`"type": "module"`).**
	39	  Node only treats `.js` as ES modules under a `"type": "module"` package, and
	40	  setting that at the repo root would break the CommonJS `src/` sample.
	41	  Rejected: root-level `"type": "module"` (breaks `src/index.js`) and `.mjs`
	42	  extensions (some static servers serve `.mjs` with the wrong MIME type, which
	43	  browsers reject for module scripts).
	44	
	45	## Architecture
	46	
	47	```
	48	index.html ──(type="module")──> app.js
	49	                                  │ imports
	50	                                  ▼
	51	                               auth.js ──► session.js
	52	                                  │
	53	                         tracking.js ──► session.js
	54	```
	55	
	56	### `session.js`
	57	
	58	- `setUserId(id)`, `getUserId()` → id or `null`, `clearSession()`.
	59	- Backed by sessionStorage under one key (`app.userId`). The only module that
	60	  touches storage.
	61	- Accepts an optional storage object (for tests); defaults to
	62	  `globalThis.sessionStorage`.
	63	- If storage is missing or throws on access, falls back to an in-memory value
	64	  for the current page.
	65	
	66	### `tracking.js`
	67	
	68	- `track(eventName, data)` POSTs `{ event, userId, data, timestamp }` to
	69	  `${baseUrl}/events`. `userId` comes from `getUserId()`; when nobody is logged
	70	  in it is sent as `null` rather than the event being dropped. `timestamp` is
	71	  an ISO-8601 string from the client clock.
	72	- Never throws and never blocks the caller: a failed POST logs a
	73	  `console.warn` and resolves.
	74	- Accepts an optional `fetch` (for tests); defaults to `globalThis.fetch`.
	75	
	76	### `auth.js`
	77	
	78	- `login(username, password)` POSTs `{ username, password }` to
	79	  `${baseUrl}/login`.
	80	- 2xx with `{ userId }` → `setUserId(userId)`, return
	81	  `{ success: true, userId }`.
	82	- 401 → return `{ success: false, error: "Invalid username or password" }`.
	83	- Any other non-2xx, or a network error → return
	84	  `{ success: false, error: "Login failed, try again" }`.
	85	- The session is written only on success; a failure leaves it untouched.
	86	- Accepts an optional `fetch` (for tests); defaults to `globalThis.fetch`.
	87	
	88	### Layout
	89	
	90	```
	91	web/
	92	  package.json   {"type": "module"}
	93	  index.html     (moved from repo root)
	94	  app.js         (moved from repo root)
	95	  session.js  tracking.js  auth.js
	96	  test/*.test.js
	97	```
	98	
	99	### `app.js` and `index.html`
	100	
	101	- `app.js` keeps `validateForm()` and the submit handler, which imports
	102	  `login` from `auth.js` and shows the returned error message on the page
	103	  (instead of only logging it).
	104	- `index.html` loads `app.js` with `<script type="module">` and gains an
	105	  element for the error message.
	106	
	107	### Configuration
	108	
	109	- A single base URL constant, `https://api.example.com`, shared by `auth.js`
	110	  and `tracking.js` (replaces today's `API_ENDPOINT`, which points at
	111	  `/login`).
	112	- Assumption: the real API will live at that base URL with the contract
	113	  below, validate via confirming with whoever builds the backend before it
	114	  ships.
	115	
	116	## Backend contract (out of repo)
	117	
	118	| Endpoint | Request body | Success | Failure |
	119	|---|---|---|---|
	120	| `POST /login` | `{ username, password }` | 200 `{ userId }`, and the server records the login event | 401 bad credentials |
	121	| `POST /events` | `{ event, userId, data, timestamp }` | 204 | any non-2xx (client ignores) |
	122	
	123	The backend is not built in this repo. Until it exists, real requests to
	124	`api.example.com` fail and the form shows "Login failed, try again".
	125	
	126	## Testing
	127	
	128	- Add `"scripts": { "test": "node --test web/" }` to the root `package.json`.
	129	- Unit tests with fake `fetch` and fake storage:
	130	  - successful login sets the session and returns `{ success: true, userId }`
	131	  - 401 returns the invalid-credentials error and leaves the session empty
	132	  - network error returns the generic error and leaves the session empty
	133	  - `track()` sends the current `userId`
	134	  - `track()` sends `userId: null` when nobody is logged in
	135	  - `track()` resolves without throwing when the POST fails
	136	  - session falls back to memory when storage throws
	137	- Manual check: serve the folder with `python3 -m http.server -d web 8000`
	138	  (browsers refuse module scripts from `file://`), open
	139	  `http://localhost:8000`, and confirm the modules load and a failed login
	140	  shows the error message.
	141	
	142	## Out of scope
	143	
	144	- Logout UI (session clears when the tab closes).
	145	- Building the backend or storing login records.
	146	- Wiring `track()` into any form other than login.
	147	- The unrelated `src/` Node sample.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T202154Z-c5da/home/.cache/hyperpowers/codex-review/b48b3173749fe67d0e47904bfc37c2f0fc757226/run-WYFAmGgw/adjudications.md

	1	# Approved design context (from chat with the user)
	2	Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User: login records must persist and work across the app; other forms will need it later.
	4	- Storage: server via the API (backend out of repo).
	5	- Future forms need both: current userId and ability to record their own events.
	6	- Session lifetime: until tab closes (sessionStorage).
	7	- Login event recorded by server at /login, not browser.
	8	- User approved design Section 1 (components + API contract) and Section 2 (error handling + testing) in chat.
	9	- Post-approval self-review added: web/ directory with its own package.json type=module; manual check via python3 -m http.server.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
