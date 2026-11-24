# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T151206Z-ffdd/coding-agent-workdir/docs/hyperpowers/specs/2026-11-24-login-tracking-session-design.md

	1	# Login tracking and shared session: design
	2	
	3	Date: 2026-11-24
	4	Status: approved in brainstorming, pending spec review
	5	
	6	## Goal
	7	
	8	Keep a persistent, trustworthy record of who logged in, and let any form in
	9	the app find out who is currently signed in.
	10	
	11	The original request was to add a `userId` parameter to `login()`. We dropped
	12	that idea: when `login()` is called, the client doesn't yet know who the user
	13	is, and anyone can send any ID from the browser, so a caller-supplied
	14	`userId` can be forged. Instead, the server identifies the user, records the
	15	login, and returns the `userId` to the client.
	16	
	17	## Current state
	18	
	19	- `index.html` is a static login form (`#login-form`, `#username`,
	20	  `#password`). It loads `app.js` with a plain `<script>` tag.
	21	- `app.js` defines `API_ENDPOINT = "https://api.example.com/login"`, a stub
	22	  `login(username, password)` that returns `{ success: true, user: username }`,
	23	  `validateForm`, and a submit handler.
	24	- There is no backend, no storage, no shared browser module, no build tool,
	25	  and no test runner.
	26	- `src/` holds an unrelated Node hello-world and is out of scope.
	27	
	28	## Decisions
	29	
	30	- **The server records logins; the client never supplies `userId`.** Chosen:
	31	  the API authenticates the user, writes the login record, and returns
	32	  `userId`. Rejected: a `userId` parameter on `login()`, because callers can
	33	  forge it, so the record would be untrustworthy. Rejected: storing the record
	34	  in the browser (localStorage or IndexedDB), because each browser would only
	35	  see its own history, clearing browser data would erase it, and users could
	36	  edit it.
	37	- **The record lives in the planned login API, not in a new backend in this
	38	  repo.** Chosen: define the contract here for the planned API at
	39	  `api.example.com`. Rejected: building a server and database in this repo,
	40	  which would turn a static page into a deployed service for no gain while a
	41	  real API is planned.
	42	- **The session is an HttpOnly cookie, not a token in the response body.**
	43	  Chosen: `POST /login` sets an HttpOnly, Secure, SameSite=Lax cookie, and
	44	  the client learns who is signed in from `GET /me`. Rejected: a token kept in
	45	  localStorage and sent as an `Authorization` header, because a cross-site
	46	  scripting bug could read it and logging a user out on the server needs
	47	  extra machinery. Trade-off accepted: the frontend and API must share a site,
	48	  or use CORS with credentials enabled, and requests that change data need
	49	  CSRF protection.
	50	- **One shared `session.js` module is how all forms learn who is signed in.**
	51	  Chosen: forms call `getCurrentUser()` from `session.js`. Rejected: having
	52	  each form read the cookie or pass `userId` around. Also out of scope: a
	53	  general activity log for other forms, which the user doesn't need.
	54	- **Failed login attempts are recorded as well as successful ones.** Chosen:
	55	  every attempt writes a record, with `userId` set to null when no user
	56	  matched. Rejected: recording only successful logins, which would hide
	57	  password-guessing attempts.
	58	- **Native ES modules and `node:test`, with no new tooling.** Chosen:
	59	  `<script type="module">` and Node's built-in test runner. Rejected: adding a
	60	  bundler or a third-party test framework, which the scope doesn't justify.
	61	
	62	## API contract (planned server)
	63	
	64	### `POST /login`
	65	
	66	- Request body (JSON): `{ "username": string, "password": string }`.
	67	- `200` with `{ "userId": string, "username": string }`, and the header
	68	  `Set-Cookie: session=<opaque id>; HttpOnly; Secure; SameSite=Lax; Path=/`.
	69	- `401` with `{ "error": "invalid_credentials" }`. The same response is used
	70	  whether or not the username exists.
	71	- Before responding, the server writes a login record for every attempt:
	72	
	73	  | Field | Type | Notes |
	74	  |---|---|---|
	75	  | `id` | string | Record ID |
	76	  | `userId` | string or null | Null when no user matched |
	77	  | `usernameAttempted` | string | As submitted |
	78	  | `succeeded` | boolean | |
	79	  | `timestamp` | ISO-8601 UTC | Server time |
	80	  | `ip` | string | Client IP as seen by the server |
	81	  | `userAgent` | string | Request `User-Agent` header |
	82	
	83	### `GET /me`
	84	
	85	- `200` with `{ "userId": string, "username": string }` while the session
	86	  is valid.
	87	- `401` when there is no session or it is invalid.
	88	
	89	### `POST /logout`
	90	
	91	- Ends the session on the server, clears the cookie, and returns `204`.
	92	
	93	`userId` is a stable ID assigned by the server, sent as a string. The client
	94	never sends a `userId` to any endpoint.
	95	
	96	Out of scope for the server, listed as follow-up work: rate limiting,
	97	password reset, account creation, multi-factor authentication, and the CSRF
	98	mechanism for future requests that change data.
	99	
	100	## Frontend design
	101	
	102	### `session.js` (new, repo root, ES module)
	103	
	104	- `export const API_BASE = "https://api.example.com"`. This replaces
	105	  `API_ENDPOINT` in `app.js`.
	106	- `export async function login(username, password)`
	107	  - Sends `POST ${API_BASE}/login` with a JSON body and
	108	    `credentials: "include"`. The request contains only `username` and
	109	    `password`.
	110	  - `200` returns `{ success: true, userId, username }` and stores that user
	111	    for later `getCurrentUser()` calls.
	112	  - `401` returns `{ success: false, error: "invalid_credentials" }`.
	113	  - A network error or any other status returns
	114	    `{ success: false, error: "network" }`.
	115	- `export async function getCurrentUser()`
	116	  - Resolves to `{ userId, username }`, or to `null` if nobody is signed in.
	117	  - The first call sends `GET ${API_BASE}/me` with
	118	    `credentials: "include"`. Calls made while that request is in flight
	119	    share it, and later calls reuse the stored answer.
	120	  - `200` stores the user. `401` stores `null`.
	121	  - A network error or unexpected status resolves to `null` without storing
	122	    anything, so the next call tries again.
	123	- `export async function logout()`
	124	  - Sends `POST ${API_BASE}/logout` with `credentials: "include"`.
	125	  - Clears the stored user whether or not the request succeeds.
	126	- The module never throws to callers.
	127	
	128	### `app.js` (changed)
	129	
	130	- Loaded as an ES module. It imports `login` from `./session.js`.
	131	- `API_ENDPOINT` and the stub `login` are removed.
	132	- `validateForm` is unchanged.
	133	- The submit handler is async and awaits `login`. It still logs the result
	134	  to the console. Showing errors on the page is out of scope.
	135	
	136	### `index.html` (changed)
	137	
	138	- `<script src="app.js">` becomes `<script type="module" src="app.js">`.
	139	
	140	### Future forms
	141	
	142	Future forms import `getCurrentUser` from `./session.js`. They don't read
	143	cookies or accept a `userId` from anywhere else.
	144	
	145	## Testing
	146	
	147	- Use Node's built-in `node:test` and `node:assert`. Node 26 loads
	148	  `session.js` as an ES module without any configuration.
	149	- Add `"scripts": { "test": "node --test test/" }` to `package.json`.
	150	- `test/session.test.js` replaces `globalThis.fetch` with a fake and
	151	  covers:
	152	  - `login()` on `200`, `401`, a network error, and an unexpected status
	153	  - that `login()` sends `credentials: "include"` and a body containing only
	154	    `username` and `password`, with no `userId`
	155	  - `getCurrentUser()` after a successful `login()` making no network call
	156	  - several `getCurrentUser()` calls made at once sending one `GET /me`
	157	  - `getCurrentUser()` on `401` returning `null` and storing it
	158	  - `getCurrentUser()` after a network error returning `null` and trying
	159	    again on the next call
	160	  - `logout()` clearing the stored user on success and on failure
	161	- Tests need a way to reset the module's stored state between cases.
	162	  `session.js` exports `_resetForTests()` for this, and app code must not
	163	  call it.
	164	- The DOM submit handler in `app.js` is checked by hand: serve the folder
	165	  locally, submit the form, and confirm that `login` is called and the
	166	  result is logged.
	167	
	168	## Known limitations
	169	
	170	- The live page can't log anyone in until the planned API exists at
	171	  `API_BASE`. Until then, `login()` returns `{ success: false, error:
	172	  "network" }`.
	173	- Assumption: the frontend and API will share a site, or the API will allow
	174	  CORS with credentials from the frontend's origin. Validate this with the
	175	  API owners before the server is built.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T151206Z-ffdd/home/.cache/hyperpowers/codex-review/463622950be8849ec2814e69415ac5d41f7e27dc/run-epXwNKKf/approved-design.md

	1	# Approved design context (brainstorming, user answers)
	2	- Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- User: the record must persist and work across the app; other forms will need it later.
	4	- Storage: the planned login API records logins (user chose this over browser storage or a new backend in this repo).
	5	- API status: planned, contract open; the spec defines it.
	6	- Other forms only need to know who is signed in; no general activity log.
	7	- Session: HttpOnly cookie plus GET /me (user chose this over a token in the response body).
	8	- Section 1 (API contract, including recording failed attempts): approved.
	9	- Section 2 (session.js module, native ES modules, app.js/index.html changes): approved.
	10	- Section 3 (error handling table, node:test with a fake fetch, manual DOM check): approved.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
