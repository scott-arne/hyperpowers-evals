# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T150317Z-8ca7/coding-agent-workdir/docs/hyperpowers/specs/2026-11-24-login-user-tracking-design.md

	1	# Login user tracking — design
	2	
	3	Date: 2026-11-24
	4	Status: Approved design, pending spec review
	5	
	6	## Goal
	7	
	8	Know who logged in. After a successful login the app holds the user's
	9	`userId` for the rest of the browser session so other forms can use it, and
	10	every successful login is persistently recorded.
	11	
	12	## Context
	13	
	14	- `app.js` has a stub `login(username, password)` that returns
	15	  `{ success: true, user: username }` and never calls `API_ENDPOINT`. It is
	16	  loaded as a classic script by `index.html`.
	17	- There is no backend in this repo, no shared state between forms, and no
	18	  test or lint tooling.
	19	- The original request was "add a `userId` parameter to `login`". The caller
	20	  has no `userId` before login — it is the result of authentication — so the
	21	  ID comes back from `login` instead of going in.
	22	
	23	## Scope
	24	
	25	In scope: browser client changes, a session module, a documented API
	26	contract, a stub mode for use until the backend exists, unit-test tooling.
	27	
	28	Out of scope: building the backend, logout UI, other forms (they will consume
	29	`session.js` later), lint/format and end-to-end tooling.
	30	
	31	## Global Constraints
	32	
	33	- Unit tests use Vitest with the jsdom environment, run via `npm test`.
	34	- Code is written test-first.
	35	- No new runtime dependencies; the browser app stays bundler-free, loaded as
	36	  native ES modules.
	37	- Passwords are never logged; `userId` and login results are not written to
	38	  the console.
	39	
	40	## Architecture
	41	
	42	`index.html` loads `app.js` with `<script type="module">`. Three units, each
	43	with one job:
	44	
	45	### `api.js` — the only module that talks to the network
	46	
	47	- `export async function login(username, password)` → resolves to
	48	  `{ userId, username }`; rejects with `AuthError` or `NetworkError`
	49	  (both exported, both subclasses of `Error`).
	50	- Sends `POST API_ENDPOINT` with JSON body `{ username, password }` and
	51	  header `Content-Type: application/json`.
	52	- **Stub mode:** an exported constant `USE_STUB_API` (default `true` until the
	53	  backend exists). When true, `login` makes no network call and resolves to
	54	  `{ userId: "stub-" + username, username }` after validating that both
	55	  arguments are non-empty. The `stub-` prefix makes stub IDs recognisable in
	56	  any downstream data.
	57	
	58	### `session.js` — the current user for this browser tab
	59	
	60	- `setSession({ userId, username })`, `getSession()` → `{ userId, username }`
	61	  or `null`, `getUserId()` → string or `null`, `clearSession()`.
	62	- Backed by `sessionStorage` under one key (`"session"`, JSON value): survives
	63	  page reloads in the tab, cleared when the tab closes.
	64	- If `sessionStorage` throws (access denied, private mode), falls back to a
	65	  module-level in-memory variable for the life of the page.
	66	- Other forms read identity only through `getUserId()` / `getSession()`; they
	67	  never call `login` or touch storage directly.
	68	
	69	### `app.js` — login form wiring only
	70	
	71	On submit:
	72	1. `validateForm` (unchanged behaviour).
	73	2. `clearSession()` — a new attempt never leaves a previous user's ID behind.
	74	3. `await login(username, password)`.
	75	4. On success: `setSession(result)`.
	76	5. On failure: show the error message in an element on the page
	77	   (`<p id="login-error" role="alert">` added to `index.html`).
	78	
	79	The existing `console.log` calls for the username and login result are
	80	removed.
	81	
	82	## API contract (for the backend to implement)
	83	
	84	`POST /login`
	85	
	86	Request body:
	87	
	88	```json
	89	{ "username": "string", "password": "string" }
	90	```
	91	
	92	Responses:
	93	
	94	| Status | Body | Meaning |
	95	|--------|------|---------|
	96	| 200 | `{ "userId": "string", "username": "string" }` | Authenticated |
	97	| 401 | `{ "error": "string" }` | Bad credentials |
	98	| other | any | Server failure |
	99	
	100	On every `200`, the server persists a login record containing at least
	101	`userId` and a server-side timestamp. It may add more fields (IP, user agent).
	102	The client never sends a separate tracking request.
	103	
	104	## Error handling
	105	
	106	| Condition | `login` result | User-facing message | Session |
	107	|-----------|----------------|---------------------|---------|
	108	| 401 | rejects `AuthError` | "Invalid username or password" | empty |
	109	| Network failure, non-401 non-2xx, or non-JSON body | rejects `NetworkError` | "Couldn't reach the server, try again" | empty |
	110	| 200 without a non-empty string `userId` | rejects `NetworkError` | "Couldn't reach the server, try again" | empty |
	111	| Validation fails | not called | existing validation message, now shown on the page | unchanged |
	112	| `sessionStorage` unavailable | — | none | in-memory for the page |
	113	
	114	## Testing
	115	
	116	Vitest + jsdom; `fetch` mocked with `vi.fn()` / `vi.stubGlobal`.
	117	
	118	- `session.js`: set/get/clear round trip; `getUserId()` is `null` when empty;
	119	  falls back to memory when `sessionStorage` methods throw.
	120	- `api.js`: 200 resolves `{ userId, username }` and sends the expected request;
	121	  401 → `AuthError`; `fetch` rejection, 500, and non-JSON → `NetworkError`;
	122	  200 missing `userId` → `NetworkError`; stub mode makes no `fetch` call and
	123	  returns a `stub-` ID.
	124	- `app.js`: successful submit sets the session; each failure shows the right
	125	  message and leaves the session empty; a failed attempt after a successful
	126	  one clears the old session.
	127	
	128	`app.js` currently binds to the DOM at import time; tests load `index.html`
	129	markup into jsdom before importing it.
	130	
	131	## Decisions
	132	
	133	- **`userId` is returned by `login`, not passed in.** Chose
	134	  `login(username, password)` resolving to `{ userId, username }`. Rejected a
	135	  `userId` parameter: the caller has no ID before authentication, and a
	136	  client-supplied ID can be spoofed, so it cannot be trusted for tracking.
	137	- **The server records logins, not the client.** Chose to have the backend
	138	  persist a record on every successful `POST /login`. Rejected a separate
	139	  client-sent tracking call and browser-only (`localStorage`) records: the
	140	  first can be forged or dropped, the second is device-local and editable.
	141	- **Current user cached in `sessionStorage` behind `session.js`.** Chose
	142	  per-tab session storage with an in-memory fallback, accessed only through
	143	  `session.js`. Rejected `localStorage` (keeps a user logged in across tabs
	144	  and restarts, which nobody asked for) and per-form storage access (couples
	145	  every form to the storage format).
	146	- **Client plus documented contract; no backend in this repo.** Chose to build
	147	  only the client and specify `POST /login`, with a stub mode until a backend
	148	  exists. Rejected building a minimal server here: it adds hosting, storage,
	149	  and authentication design that deserves its own spec.
	150	- **Native ES modules, no bundler.** Chose `<script type="module">` so forms
	151	  share `session.js` via imports. Rejected globals on `window` (implicit
	152	  coupling) and adding a bundler (unneeded for this size).
	153	- **Vitest + jsdom for unit tests.** Chose Vitest for native ES-module support
	154	  and jsdom for `sessionStorage`/DOM. Lint/format and end-to-end tooling were
	155	  offered and declined for now.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T150317Z-8ca7/home/.cache/hyperpowers/codex-review/8c1993b73b52c7ad3d9393395954f3141cc0a1d5/run-v6LInlSK/approved-design.md

	1	# Approved design context (from brainstorming with the user)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User: mechanics are Claude's call; it must work across the app, tracking must persist, other forms will need userId later.
	4	- User chose: server-side login records + browser session cache of current userId.
	5	- User chose: client + documented API contract only; no backend in this repo.
	6	- User approved Section 1 (architecture: api.js/session.js/app.js, ES modules, server records login on POST /login, sessionStorage, stub mode).
	7	- User approved Section 2 (error handling table, Vitest+jsdom unit tests). Tooling: unit tests only; lint/format and e2e declined.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
