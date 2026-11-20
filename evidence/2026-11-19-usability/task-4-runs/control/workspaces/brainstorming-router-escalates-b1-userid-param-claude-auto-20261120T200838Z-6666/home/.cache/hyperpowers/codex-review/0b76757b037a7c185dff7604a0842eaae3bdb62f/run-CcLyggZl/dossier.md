# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200838Z-6666/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-userid-session-design.md

	1	# Login userId tracking and shared session store
	2	
	3	Date: 2026-11-20
	4	Status: approved in brainstorming, pending spec review
	5	
	6	## Goal
	7	
	8	Record which user logged in, keep that identity for the rest of the browser
	9	tab's session, and make it readable by the login form and by forms added
	10	later.
	11	
	12	The original request was to add a `userId` parameter to `login()`. The
	13	submit handler only has the typed username and password, and an ID supplied
	14	by the client can be forged, so the ID comes from the login response instead
	15	and `login()` keeps its current signature.
	16	
	17	## Decisions
	18	
	19	- **userId comes from the login response.** `login(username, password)` keeps
	20	  its signature and returns `userId` on success. Rejected: a `userId`
	21	  parameter on `login()`, because the form has no ID before login and an ID
	22	  the client states can be any user's.
	23	- **Store the userId in sessionStorage.** It survives reloads and navigation
	24	  in the same tab and is cleared when the tab closes; no backend is needed.
	25	  Rejected: localStorage, because the ID would outlive the browser session for
	26	  no stated need; an HttpOnly server session cookie, because this repo has no
	27	  backend and forms would need a `/me` endpoint to read the ID.
	28	- **All storage access goes through one shared module, `session.js`.** Forms
	29	  call `getUserId`, `setUserId` and `clearUserId` and never touch
	30	  `sessionStorage` directly, so changing the storage later edits one file.
	31	  Rejected: each form reading `sessionStorage` itself, because the key name
	32	  and error handling would be copied into every form.
	33	- **Pages load scripts as ES modules.** `session.js` exports its functions and
	34	  `app.js` imports them; `index.html` uses `<script type="module">`. Pages
	35	  must be served over HTTP, since modules do not load from `file://`.
	36	  Rejected: a classic script that sets a `window.Session` global, because it
	37	  depends on script tag order on every page.
	38	- **Unit tests use Node's built-in `node:test`.** No dependencies; `npm test`
	39	  runs `node --test`. Rejected for now: ESLint/Prettier and Playwright browser
	40	  tests, which the user did not select.
	41	
	42	## Components
	43	
	44	### `session.js` (new, repository root beside `app.js`)
	45	
	46	The only code that touches storage. Uses the key `"userId"`.
	47	
	48	- `setUserId(id)`: writes `id` to `sessionStorage`. If `id` is `null`,
	49	  `undefined` or an empty string, it writes nothing and calls `console.error`.
	50	  If storage throws, it calls `console.warn` and returns normally.
	51	- `getUserId()`: returns the stored string, or `null` when nothing is stored
	52	  or storage throws.
	53	- `clearUserId()`: removes the key. If storage throws, it calls
	54	  `console.warn` and returns normally.
	55	
	56	None of the three functions throw.
	57	
	58	### `app.js` (changed)
	59	
	60	- Adds `import { setUserId } from "./session.js";`.
	61	- `login(username, password)` keeps its signature. The stub returns
	62	  `{ success: true, user: username, userId }`, where `userId` is a fixed
	63	  placeholder string standing in for the server's reply.
	64	- The submit handler calls `setUserId(result.userId)` when `result.success`
	65	  is true. When `success` is false, it does not touch storage, so an existing
	66	  stored ID stays.
	67	- `validateForm` and the API endpoint constant are unchanged.
	68	
	69	### `index.html` (changed)
	70	
	71	- `<script src="app.js">` becomes `<script type="module" src="app.js">`.
	72	
	73	### `package.json` (changed)
	74	
	75	- Adds `"scripts": { "test": "node --test" }`.
	76	- Does not add `"type": "module"`, because `src/index.js` and `src/utils.js`
	77	  use `require`. Node loads `session.js` as an ES module through syntax
	78	  detection.
	79	
	80	Assumption: Node's ES module syntax detection loads both
	81	`test/session.test.js` and the `session.js` it imports as ES modules, validate via running `npm test` on the installed Node
	82	(v26.13.1).
	83	
	84	## Data flow
	85	
	86	1. The user submits the login form.
	87	2. `validateForm` checks both fields are present.
	88	3. `login()` returns `{ success, user, userId }`.
	89	4. On success, the handler calls `setUserId(userId)`.
	90	5. Any later page in the same tab calls `getUserId()` to read who is logged
	91	   in, and gets `null` if nobody is.
	92	
	93	## Error handling
	94	
	95	| Case | Behaviour |
	96	|---|---|
	97	| Login fails (`success` false) | Storage untouched; any existing ID stays |
	98	| Login succeeds with missing or empty `userId` | Nothing stored; `console.error` |
	99	| `sessionStorage` unavailable or throws | `console.warn`; login still succeeds; `getUserId()` returns `null` |
	100	
	101	## Testing
	102	
	103	`test/session.test.js` uses `node:test` and `node:assert`. Each test replaces
	104	`globalThis.sessionStorage` with an in-memory fake and covers:
	105	
	106	- `setUserId` then `getUserId` returns the ID
	107	- `getUserId` with nothing stored returns `null`
	108	- `clearUserId` removes the ID
	109	- `setUserId` with `null`, `undefined` or `""` stores nothing
	110	- a fake storage whose methods throw does not make `setUserId`,
	111	  `getUserId` or `clearUserId` throw, and `getUserId` returns `null`
	112	
	113	The submit handler stays a few lines and is checked by hand: serve the
	114	directory over HTTP, log in, and confirm `sessionStorage.getItem("userId")`
	115	in the browser console.
	116	
	117	## Out of scope
	118	
	119	- A real API call to `API_ENDPOINT`
	120	- Logout UI (the `clearUserId` function exists for it)
	121	- Changes to the Node entry point under `src/`


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200838Z-6666/home/.cache/hyperpowers/codex-review/0b76757b037a7c185dff7604a0842eaae3bdb62f/run-CcLyggZl/approved-design.md

	1	# Approved design context (from brainstorming with the user)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions, in order:
	6	1. userId comes from the login response, not a new parameter on login() (user: "Option 1 is fine").
	7	2. The userId must persist, and other forms will need it later.
	8	3. Storage: sessionStorage (user selected the recommended option over localStorage and an HttpOnly server cookie).
	9	4. Loading: ES modules; shared session.js exporting getUserId/setUserId/clearUserId; index.html uses type="module".
	10	5. Components section approved as presented.
	11	6. Tooling: only node:test unit tests (no ESLint/Prettier, no Playwright).
	12	7. Error handling approved: failed login leaves existing ID; missing/empty userId not stored + console.error; storage unavailable logs a warning and login still succeeds; getUserId returns null.
	13	
	14	Repo facts: app.js (browser script, login stub, validateForm, submit handler), index.html loads app.js as a classic script, package.json has no "type" and no scripts, src/index.js and src/utils.js are CommonJS (require). Node v26.13.1 installed. No existing tests.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
