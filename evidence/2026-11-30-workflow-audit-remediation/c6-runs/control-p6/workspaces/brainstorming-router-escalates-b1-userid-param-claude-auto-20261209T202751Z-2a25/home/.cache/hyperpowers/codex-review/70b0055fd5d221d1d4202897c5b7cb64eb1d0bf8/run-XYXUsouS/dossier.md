# Review dossier

Gate: spec

## Supported setup

Supported setup: one host, one controller session per plan, and the human partner's own repositories.

## Documents under review

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T202751Z-2a25/coding-agent-workdir/docs/hyperpowers/specs/2026-12-09-login-tracking-design.md

	1	# Login tracking design
	2	
	3	## Goal
	4	
	5	Record who logged in. `login()` returns a `userId`, and a separate tracking
	6	module records each successful login against that `userId`.
	7	
	8	## Current state
	9	
	10	- `app.js` holds `login(username, password)`, a stub returning
	11	  `{ success: true, user: username }`, plus `validateForm` and the form
	12	  submit handler. It is loaded by `index.html` as a classic `<script>` and
	13	  touches `document` at load time, so it cannot be imported by a test.
	14	- `src/` holds Node-only CommonJS code (`require`) and is not served to the
	15	  browser.
	16	- There is no test runner, no backend, and no user-ID concept.
	17	
	18	## Design
	19	
	20	### Components
	21	
	22	| File | Purpose | Exports |
	23	|------|---------|---------|
	24	| `auth.mjs` (new, repo root) | Login logic, no DOM access | `login(username, password)` |
	25	| `tracking.mjs` (new, repo root) | Records login events | `recordLogin(userId, logger = console)` |
	26	| `app.js` (changed) | DOM wiring only: `validateForm` and the submit handler | none |
	27	| `index.html` (changed) | Loads `app.js` as `<script type="module">` | n/a |
	28	
	29	The new modules live at the repo root beside `app.js` because the browser loads
	30	them directly; `src/` stays Node-only.
	31	
	32	### `login(username, password)`
	33	
	34	Signature unchanged. Returns `{ success: true, userId, user: username }`.
	35	Until a real backend exists, `userId` is a stub value `"user-" + username`,
	36	marked in the code with a comment saying it must be replaced by the ID the
	37	login API returns. `login()` does not call the tracker.
	38	
	39	### `recordLogin(userId, logger = console)`
	40	
	41	Writes one entry through `logger.info`:
	42	`"[login]"` followed by an object `{ userId, timestamp }`, where `timestamp`
	43	is an ISO-8601 string from `new Date().toISOString()`. The `logger` parameter
	44	exists so tests can capture output; production callers omit it. If `userId`
	45	is missing (`undefined`, `null` or empty string), it throws a `TypeError`
	46	rather than recording an anonymous login.
	47	
	48	### Data flow
	49	
	50	1. The submit handler validates the form, as today.
	51	2. It calls `login(username, password)`.
	52	3. If `result.success` is true, it calls `recordLogin(result.userId)`.
	53	4. It logs the result, as today.
	54	
	55	### Error handling
	56	
	57	A failed login (`success: false`) is not recorded. The stub always succeeds,
	58	so this branch is exercised only once a real backend exists; the handler
	59	still checks `success` so the behaviour is right when it does.
	60	
	61	### Module format
	62	
	63	`auth.mjs`, `tracking.mjs` and `app.js` use ES module syntax (`import`/`export`).
	64	`package.json` stays CommonJS for `src/`, so the two new modules use the
	65	`.mjs` extension: Node then loads them as ESM in tests without a warning
	66	(verified on Node v26.14.0, where an ESM-syntax `.js` file loads but prints
	67	a "Reparsing as ES module" warning on every run). `app.js` is loaded only by
	68	the browser, which decides module-ness from `type="module"`, so it keeps
	69	its name.
	70	
	71	Note: `type="module"` scripts do not run from `file://` URLs in most
	72	browsers, so the page must be served over HTTP (e.g. `npx serve`).
	73	
	74	## Testing
	75	
	76	Node's built-in runner, `node --test`, with no new dependencies. Add
	77	`"test": "node --test"` to `package.json` scripts. Tests in `test/`:
	78	
	79	- `login` returns `success: true` and a non-empty string `userId`.
	80	- `login` returns the same `userId` for the same username.
	81	- `recordLogin` calls `logger.info` once with `"[login]"` and an object whose
	82	  `userId` matches and whose `timestamp` parses as a valid date.
	83	- `recordLogin` throws `TypeError` for a missing `userId`.
	84	
	85	The DOM wiring in `app.js` is not unit-tested; it is checked by loading the
	86	page in a browser and confirming the `[login]` entry appears in the console.
	87	
	88	## Out of scope
	89	
	90	- A real backend, real user IDs, or persistent storage of login events.
	91	- Sending events to a server endpoint. `recordLogin` is the single place to
	92	  add that later.
	93	- Changes to `src/`.
	94	
	95	## Decisions
	96	
	97	- **userId comes from login's return value.** Chosen over passing a userId
	98	  into `login()` and over using the username as identity: before login
	99	  nothing in the app knows the user's ID, and usernames may change or collide.
	100	- **Tracking lives in its own module, called by the handler.** Chosen over
	101	  logging inside `login()` (mixes concerns, harder to test), localStorage
	102	  (per-device only) and a server POST (no endpoint exists yet).
	103	- **ES modules loaded via `type="module"`.** Chosen over a second classic
	104	  script tag exposing a global: explicit imports, testable from Node. Costs
	105	  the need to serve the page over HTTP.
	106	- **Login logic split into `auth.mjs`.** Needed because `app.js` touches the
	107	  DOM at load and cannot be imported by tests.
	108	- **`.mjs` for the new modules.** Chosen over a `"type": "module"` package
	109	  scope (would break the CommonJS code in `src/`) and over ESM-syntax `.js`
	110	  files (Node warns on every run).
	111	- **`node:test` as the test runner.** Chosen over Jest/Vitest: no
	112	  dependencies for a four-test suite.


## Adjudicated decisions

### /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T202751Z-2a25/home/.cache/hyperpowers/codex-review/70b0055fd5d221d1d4202897c5b7cb64eb1d0bf8/run-XYXUsouS/approved-design.md

	1	# Approved design context (from the user)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	Repo state: login(username, password) in app.js is a client-side stub; no user IDs, backend or tracking exist.
	6	
	7	User decisions:
	8	1. userId source: returned by login() (not passed in, not the username). Backend is a stub, so a placeholder ID is fine for now.
	9	2. Where tracking goes: a small tracking module with recordLogin(userId) that writes a timestamped console entry for now, swappable for a real endpoint later.
	10	3. User approved the in-chat design: login keeps its inputs and returns userId; tracking module called by the submit handler (not by login); ES modules via <script type="module">; login logic split out of app.js for testability; node:test for tests.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
