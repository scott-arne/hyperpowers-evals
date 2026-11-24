# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261123T233911Z-136f/coding-agent-workdir/docs/hyperpowers/specs/2026-11-23-persistent-login-session-design.md

	1	# Persistent Login Session — Design
	2	
	3	## Goal
	4	
	5	Record who logged in, keep it across page reloads and browser restarts, and
	6	give every current and future form one shared way to read it.
	7	
	8	The original request was to add a `userId` parameter to `login()`. That was
	9	dropped: before login the client has no userId, only what the user typed. The
	10	id is a *result* of logging in, so `login()` returns it and a shared session
	11	module stores it.
	12	
	13	## Decisions
	14	
	15	- **The userId is returned by `login()`, not passed in.** The only caller is
	16	  the login form, which knows only the username and password. A parameter
	17	  would end up holding the username again or a value the client made up.
	18	  Rejected: a `userId` parameter on `login()`.
	19	- **Store the id in localStorage behind a `session.js` module.** It survives
	20	  reloads and browser restarts, and it works today with the stubbed API.
	21	  Rejected: sessionStorage (cleared when the tab closes); an httpOnly server
	22	  session cookie (more secure, but needs a real backend, so it's the expected
	23	  next step and should replace only `session.js` internals); a server-side
	24	  login history (a different goal: auditing, not tracking the current user).
	25	- **Load browser code as ES modules.** Forms import from `./session.js`, so
	26	  dependencies are explicit and nothing goes into global scope. The cost is
	27	  that the app must be served over HTTP, because `file://` pages can't load
	28	  modules. Rejected: a plain script that sets a `window.session` global
	29	  (load order is fragile and the dependency is invisible in code).
	30	- **Add a logout button that replaces the login form while logged in.** A
	31	  persisted id with no way to clear it would never expire. Rejected: exposing
	32	  `clearCurrentUser()` with no UI; placing the logout control in a header bar
	33	  or below a still-visible form (option A was chosen in the visual mockups).
	34	- **Use Node's built-in test runner and convert `src/` to ES modules.**
	35	  `node --test` needs no dependencies. Setting `"type": "module"` keeps the
	36	  repo on one module style. Rejected: lint/format and end-to-end tooling for
	37	  now; `.mjs` file extensions with `src/` left on CommonJS.
	38	
	39	## Global Constraints
	40	
	41	- `package.json` sets `"type": "module"`. All JavaScript in the repo uses
	42	  `import`/`export`.
	43	- Unit tests run with `node --test` and add no dependencies. `package.json`
	44	  gets `"scripts": { "test": "node --test" }`, so `npm test` runs them.
	45	- Only `session.js` touches `localStorage`.
	46	- Only the userId is stored. Never store passwords or tokens.
	47	
	48	## Architecture
	49	
	50	```
	51	index.html ──(type="module")──> app.js   (page wiring only)
	52	                                  │
	53	                    ┌─────────────┴─────────────┐
	54	                    v                           v
	55	                 auth.js                    session.js ──> localStorage
	56	          login(), validateForm()    get/set/clearCurrentUser
	57	```
	58	
	59	Future forms import `session.js` directly, the same way `app.js` does.
	60	
	61	### `session.js` (new, repo root)
	62	
	63	- `getCurrentUserId()` returns the stored string, or `null` if nothing is
	64	  stored.
	65	- `setCurrentUserId(id)` stores `id` under the key `currentUserId`.
	66	- `clearCurrentUser()` removes the key.
	67	- If localStorage is unavailable or throws (for example, some private-browsing
	68	  modes), every function catches the error. `get` returns `null`, and `set`
	69	  and `clear` do nothing. The app then works but forgets the user on reload.
	70	- Storage is found through `globalThis.localStorage` when each function runs,
	71	  so tests can install a fake.
	72	
	73	### `auth.js` (new, repo root)
	74	
	75	- `login(username, password)` and `validateForm(formData)` move here unchanged
	76	  from `app.js`, with one change: `login` returns `{ success, userId }`
	77	  instead of `{ success, user }`.
	78	- While `API_ENDPOINT` is still a stub, `login` returns
	79	  `{ success: true, userId: "user-" + username }`. This placeholder must be
	80	  replaced when the real API call is added.
	81	- Assumption: the real login API returns the user's id in its success
	82	  response, validate via the API contract when the stub is replaced.
	83	- `auth.js` does not touch the page or storage, so it can be imported from
	84	  Node.
	85	
	86	### `app.js` (changed)
	87	
	88	- Imports from `./auth.js` and `./session.js`.
	89	- On load, it shows the logged-in view if `getCurrentUserId()` returns a
	90	  value, and the form otherwise.
	91	- On form submit: validate, call `login`. On success, call
	92	  `setCurrentUserId(result.userId)` and switch to the logged-in view. On
	93	  failure, leave the stored id unchanged and log the error as it does today.
	94	- The Log out button calls `clearCurrentUser()` and switches back to the
	95	  form.
	96	
	97	### `index.html` (changed)
	98	
	99	- `<script type="module" src="app.js">`.
	100	- Adds a logged-in section, hidden by default: "Logged in as
	101	  `<span id="current-user">`" plus a `<button id="logout">Log out</button>`.
	102	- `app.js` switches views by toggling the `hidden` attribute on the form and
	103	  on the logged-in section.
	104	
	105	### `src/` (changed)
	106	
	107	- `src/utils.js` changes `module.exports` to `export`, and `src/index.js`
	108	  changes `require` to `import`. Behavior doesn't change.
	109	
	110	## Data Flow
	111	
	112	1. Page loads, and `app.js` calls `getCurrentUserId()`. If it returns an id,
	113	   the page shows "Logged in as <id>". Otherwise it shows the form.
	114	2. User submits the form. `validateForm` runs, then `login` returns
	115	   `{ success: true, userId }`, then `setCurrentUserId(userId)`, then the
	116	   logged-in view appears.
	117	3. User clicks Log out. `clearCurrentUser()` runs, then the form appears.
	118	
	119	## Error Handling
	120	
	121	- Validation failure: no login call, no storage change, and the error is
	122	  logged as it is today.
	123	- Login failure (`success: false`): no storage change.
	124	- Storage unavailable: handled inside `session.js` as described above. No
	125	  error reaches `app.js`.
	126	
	127	## Testing
	128	
	129	Unit tests (`node --test`, files under `test/`):
	130	
	131	- `session.test.js`: set then get returns the id; clear then get returns
	132	  `null`; get with nothing stored returns `null`; when every localStorage
	133	  method throws, get returns `null` and set/clear don't throw. A small
	134	  in-memory fake is installed on `globalThis.localStorage` for each test.
	135	- `auth.test.js`: `login` returns `{ success: true, userId: "user-<name>" }`;
	136	  `validateForm` rejects a missing username or password and accepts a
	137	  complete form.
	138	
	139	Manual browser check (serve the repo, e.g. `npx serve`):
	140	
	141	1. Log in. The form is replaced by "Logged in as user-<name>" and a Log out
	142	   button.
	143	2. Reload. You're still logged in.
	144	3. Log out. The empty form returns, and a reload keeps the form.
	145	4. `node src/index.js` still prints `Hello, world!`.
	146	
	147	## Out of Scope
	148	
	149	- Server-side sessions, tokens, and login history.
	150	- Session expiry.
	151	- Lint, format, and end-to-end tooling.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261123T233911Z-136f/home/.cache/hyperpowers/codex-review/561f38ed7db4283dc46f2086f6adcae3be31c91d/run-EleA2Cyl/approved-design.md

	1	# Approved design context (from the brainstorming conversation)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions, in order:
	6	1. Tracking must persist and work across the app; other (future) forms will need the logged-in user.
	7	2. Storage: localStorage, behind a single shared session module (user chose the recommended option over sessionStorage, server session cookie, server login history).
	8	3. Module loading: ES modules (`<script type="module">`, forms import from `./session.js`); app must be served over HTTP.
	9	4. Logout: add a logout button now.
	10	5. Structure section (session.js API, login() returns userId instead of taking it, form handler stores it on success, index.html uses type="module", session.js at repo root, src/ untouched by the feature) — approved.
	11	6. Logout placement: option A — logged-in view replaces the form; on load, view chosen from getCurrentUserId().
	12	7. Tooling: unit tests with `node --test` only (no lint, no e2e). Convert src/ CommonJS to ES modules so package.json can set "type": "module".


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
