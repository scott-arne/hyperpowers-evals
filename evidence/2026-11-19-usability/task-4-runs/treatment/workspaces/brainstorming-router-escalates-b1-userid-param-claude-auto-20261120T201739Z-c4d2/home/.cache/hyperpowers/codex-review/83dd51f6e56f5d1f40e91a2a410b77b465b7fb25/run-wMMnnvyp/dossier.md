# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201739Z-c4d2/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-tracking-design.md

	1	# Login Tracking — Design
	2	
	3	## Goal
	4	
	5	Know which user logged in. The original request was to add a `userId`
	6	parameter to `login()`. This design does not do that: the client has no
	7	userId before authenticating, and a client-supplied identity can be forged.
	8	Instead the server identifies the user from the credentials, records the
	9	login, and returns the userId to the client.
	10	
	11	## Context
	12	
	13	- `app.js` holds `login(username, password)`, a stub that never calls the
	14	  network and returns `{ success: true, user: username }`.
	15	- The login API (`https://api.example.com/login`) does not exist yet.
	16	- Nothing records logins today; the only output is `console.log`.
	17	- `app.js` attaches its form listener at load time, so it cannot be
	18	  imported by a test runner as-is. The repo has no test infrastructure.
	19	
	20	## Decisions
	21	
	22	- **Server records logins; the client never asserts identity.** Chosen:
	23	  the server derives the userId from the credentials, writes the login
	24	  record, and returns the userId. Rejected: a `userId` parameter on
	25	  `login()` (the caller has no userId before login, and a client-sent
	26	  identity is spoofable); a client-side analytics event (spoofable,
	27	  blockable, adds an endpoint); a local-only log (each browser sees only
	28	  its own logins).
	29	- **Define the contract and update the stub; no real network call yet.**
	30	  Chosen: the stub returns the contract's response shape so UI code is
	31	  ready when the backend lands. Rejected: writing the real `fetch` call
	32	  now with a stub fallback, because it builds error handling against an
	33	  API whose contract may still change.
	34	- **`login()` keeps the signature `login(username, password)`.** Chosen
	35	  because identity comes from the response. Rejected: adding a third
	36	  `userId` argument.
	37	- **Split pure logic out of `app.js` and test with `node:test`.** Chosen:
	38	  move `login` and `validateForm` into `auth.js`, loaded by the page before
	39	  `app.js`, and test them with Node's built-in runner (no dependencies).
	40	  Rejected: leaving the logic in `app.js` untested, or adding a third-party
	41	  test framework.
	42	
	43	## API Contract (for the backend)
	44	
	45	**Request:** `POST /login`, JSON body `{ "username": string, "password": string }`.
	46	
	47	**Success — 200:**
	48	```json
	49	{ "success": true, "userId": "string", "username": "string" }
	50	```
	51	
	52	**Failure — 401:**
	53	```json
	54	{ "success": false, "error": "string" }
	55	```
	56	
	57	**Server responsibility:** on every login attempt, successful or not,
	58	write a login record containing: userId (null when the username is
	59	unknown), username as submitted, timestamp (UTC), and outcome
	60	(`success` or `failure`). Where and how records are stored is the
	61	backend's decision and out of scope here.
	62	
	63	## Client Changes
	64	
	65	### `auth.js` (new)
	66	
	67	Holds `login` and `validateForm`, moved from `app.js` unchanged except:
	68	
	69	- `login(username, password)` returns
	70	  `{ success: true, userId: "stub-" + username, username }`. A comment
	71	  marks it as a stub standing in for `POST /login` per the contract above.
	72	  The stub always succeeds, as today.
	73	- Exports work in both environments: functions are declared at top level
	74	  (globals in the browser), and when `module` is defined they are also
	75	  assigned to `module.exports` for Node.
	76	
	77	### `app.js`
	78	
	79	- Keeps `API_ENDPOINT` and the form submit handler only.
	80	- On success logs `Logged in as <userId>` using `result.userId`.
	81	- Does not store the userId anywhere; nothing consumes it yet.
	82	
	83	### `index.html`
	84	
	85	- Loads `auth.js` before `app.js`.
	86	
	87	### `package.json`
	88	
	89	- Adds `"scripts": { "test": "node --test" }`.
	90	
	91	## Testing
	92	
	93	`test/auth.test.js` using `node:test` and `node:assert`:
	94	
	95	- `login("alice", "pw")` returns an object with `success === true`,
	96	  `username === "alice"`, and a non-empty string `userId`.
	97	- `login` does not take or require a userId argument (calling with two
	98	  arguments yields a userId).
	99	- `validateForm` returns `{ valid: false, error }` when username or
	100	  password is missing, `{ valid: true }` otherwise.
	101	
	102	Run with `npm test`. Manual check: open `index.html`, submit the form, and
	103	see `Logged in as stub-<username>` in the console.
	104	
	105	## Out of Scope
	106	
	107	- Building the backend or choosing its storage.
	108	- Session handling or persisting the userId in the browser.
	109	- Handling the 401 path in the UI (the stub never fails); this lands with
	110	  the real network call.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201739Z-c4d2/home/.cache/hyperpowers/codex-review/83dd51f6e56f5d1f40e91a2a410b77b465b7fb25/run-wMMnnvyp/approved-design.md

	1	# Approved design context
	2	
	3	Original user request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions (from clarifying questions):
	6	1. Tracking destination: "Server records logins" — the server knows who authenticated; client keeps login(username, password) and reads userId from the response.
	7	2. API status: "Not built yet" — define the contract here; the client stub returns the contract shape so UI is ready when the backend lands.
	8	
	9	Approved design (user said "looks good, go ahead"):
	10	- Approach A: define contract + update stub; rejected B (real fetch with stub fallback).
	11	- No userId parameter on login().
	12	- Contract: POST /login {username,password} -> 200 {success:true,userId,username} / 401 {success:false,error}; server writes a login record per attempt.
	13	- Stub returns { success: true, userId: "stub-" + username, username }.
	14	- Form handler logs result.userId; does not persist it.
	15	- Move login/validateForm into their own file loaded by the page; add node:test runner with tests of the stub's contract shape.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
