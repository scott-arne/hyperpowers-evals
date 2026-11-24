# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T150655Z-f19b/coding-agent-workdir/docs/hyperpowers/specs/2026-11-24-login-user-session-design.md

	1	# Login userId tracking and shared session
	2	
	3	## Goal
	4	
	5	Record which user logged in, and keep their userId available to the rest of
	6	the webapp until logout, so forms added later can read it.
	7	
	8	## Decisions
	9	
	10	- **The server provides the userId, not a new `login` parameter.** `login(username, password)`
	11	  keeps its signature and returns `{ success, userId }`. Rejected: adding a
	12	  `userId` parameter, because nothing on the client knows the ID before login
	13	  and a client-supplied ID can be faked. Rejected: using the username as the ID,
	14	  because it breaks if usernames can change.
	15	- **The userId persists in localStorage until logout.** Rejected: sessionStorage,
	16	  because it is lost when the tab closes and each tab would have its own session.
	17	  Rejected for now: an HttpOnly server cookie, because there is no backend yet.
	18	  The session module keeps that switch to a one-file change.
	19	- **All storage access goes through one module, `session.mjs`.** Other code calls
	20	  `setUserId`, `getUserId` and `clearSession`, and never reads localStorage
	21	  directly.
	22	- **Browser code uses ES modules with the `.mjs` extension.** Pages load scripts
	23	  with `<script type="module">`. `.mjs` lets browsers and Node tests load the
	24	  same files without setting `"type": "module"` in `package.json`, which would
	25	  break the CommonJS code in `src/`. Rejected: a plain script that sets a
	26	  `window.Session` global, because script order matters and dependencies are
	27	  hidden. Cost: development needs a local server, since modules don't load
	28	  from `file://`.
	29	- **Logout is a function only, with no UI.** `clearSession()` is exported. The
	30	  logout UI will be built along with the forms that need the userId.
	31	- **Login logic moves out of `app.js` into `auth.mjs`.** This makes it testable
	32	  in Node. `app.js` keeps only the DOM wiring.
	33	- **Tests use Node's built-in runner (`node --test`).** No dependencies needed.
	34	
	35	## Components
	36	
	37	### `session.mjs` (new, repo root)
	38	
	39	The only code that touches storage. Storage key: `drill.session.userId`.
	40	
	41	- `setUserId(id)`: stores `id` and returns `true`. Returns `false` if storage throws.
	42	- `getUserId()`: returns the stored ID, or `null` if nothing is stored or storage throws.
	43	- `clearSession()`: removes the key. Storage errors are caught.
	44	
	45	Each function looks up `globalThis.localStorage` when it is called, not when the
	46	module loads, so tests can install a stand-in.
	47	
	48	### `auth.mjs` (new, repo root)
	49	
	50	- `login(username, password)`: stub. Returns `{ success: true, userId: "stub-" + username }`.
	51	  When the real API exists, it will POST to the login endpoint and return the
	52	  server's userId.
	53	- `validateForm(formData)`: moved unchanged from `app.js`.
	54	- `completeLogin(result)`: takes the result of `login`.
	55	  - If `result.success` is false: stores nothing and returns `false`. Any
	56	    existing session is left alone.
	57	  - If the userId is missing or empty: stores nothing, logs with `console.error`,
	58	    and returns `false`.
	59	  - Otherwise: calls `setUserId(result.userId)` and logs
	60	    `User logged in: <userId>`. If `setUserId` returns `false`, it logs a
	61	    warning that the session won't persist. Returns `true`, because the login
	62	    itself succeeded.
	63	
	64	### `app.js` (modified)
	65	
	66	Becomes an ES module. Imports `login`, `validateForm` and `completeLogin` from
	67	`./auth.mjs`. The submit handler runs validation, then `login`, then
	68	`completeLogin`. It contains no logic of its own.
	69	
	70	### `index.html` (modified)
	71	
	72	`<script src="app.js">` becomes `<script type="module" src="app.js">`.
	73	
	74	### `package.json` (modified)
	75	
	76	Adds `"scripts": { "test": "node --test" }`.
	77	
	78	## Data flow
	79	
	80	1. The form is submitted and `validateForm` passes.
	81	2. `login` returns `{ success: true, userId }`.
	82	3. `completeLogin` stores the userId and logs the login.
	83	4. Any page loaded afterwards gets the ID from `getUserId()` until `clearSession()` is called.
	84	
	85	For now, "tracking" means the console log in `completeLogin`. A future
	86	analytics or audit call goes in the same place.
	87	
	88	## Error handling
	89	
	90	| Case | Behavior |
	91	|------|----------|
	92	| Login fails | Nothing stored; existing session left alone |
	93	| Login succeeds but the userId is missing or empty | Nothing stored; `console.error` |
	94	| localStorage unavailable or throws | Login finishes on this page; warning logged; ID doesn't persist |
	95	
	96	## Testing
	97	
	98	Tests go in `test/*.test.mjs` and run with `npm test`. Each test installs an
	99	in-memory localStorage stand-in on `globalThis`.
	100	
	101	- `session.mjs`: set then get returns the ID. Get returns `null` when nothing is
	102	  stored. `clearSession` removes the ID. When storage throws, `set` returns
	103	  `false` and `get` returns `null`, with no exception.
	104	- `auth.mjs`: `login` returns `stub-<username>`. `completeLogin` stores the ID on
	105	  success. It stores nothing and keeps an existing session on failure. It
	106	  refuses a missing or empty userId.
	107	
	108	Manual check: run `npx serve`, log in, confirm `drill.session.userId` appears
	109	in the browser's localStorage, reload, and confirm it's still there.
	110	
	111	## Out of scope
	112	
	113	Logout UI, a "logged in as" indicator, the real login API call, and server-side
	114	sessions or cookies.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T150655Z-f19b/home/.cache/hyperpowers/codex-review/78104e75ff5040a996d3e3971c9792131c1710ee/run-VH7g1eKD/approved-design.md

	1	# User-approved design decisions (brainstorming session)
	2	Original request: "Add a userId parameter to the login function so we can track who logged in."
	3	- userId comes from the server login response (user chose this over a new parameter); it must work across the app and persist; other forms will need it later.
	4	- Persistence: localStorage until logout (user approved).
	5	- Module loading: ES modules (user approved); local server needed for dev.
	6	- Logout: clearSession() function only, no UI (user approved).
	7	- User approved all three design sections (components; data flow & error handling; testing) as presented, matching the spec.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
