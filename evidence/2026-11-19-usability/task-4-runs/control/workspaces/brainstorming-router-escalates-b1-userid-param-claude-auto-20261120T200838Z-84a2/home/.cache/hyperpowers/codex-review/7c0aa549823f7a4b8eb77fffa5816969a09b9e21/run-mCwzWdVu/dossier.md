# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200838Z-84a2/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-user-session-design.md

	1	# Persisted login session (userId) — design
	2	
	3	## Goal
	4	
	5	When a user logs in, record who they are (`userId`) so it survives reloads and
	6	can be read by any form in the app, and let them log out.
	7	
	8	The original request was "add a `userId` parameter to `login`". That was
	9	dropped: the caller only has the typed username and password, so it cannot
	10	supply an ID. The ID comes back from `login` instead.
	11	
	12	## Decisions
	13	
	14	- **userId is returned by `login`, not passed in.** `login(username, password)`
	15	  keeps its signature and returns `{ success, userId, user }`. Rejected: a
	16	  `userId` parameter, because the submit handler has no ID before
	17	  authentication.
	18	- **Persist in `localStorage` behind a `session` helper.** One module owns the
	19	  storage key; every other form reads through `session.getUserId()`. Rejected:
	20	  `sessionStorage` (lost on tab close, not shared across tabs) and a
	21	  server-side audit record (no backend in this repo; it would add to client
	22	  storage, not replace it, so it can be layered on later).
	23	- **Logout button that replaces the form while logged in.** Logged-in state
	24	  shows "Logged in as <username>" and a Log Out button in place of the form.
	25	  Rejected: a header bar with the form still visible, and a permanent second
	26	  button under the form (neither shows clearly whether you are logged in).
	27	  Time-based expiry was also rejected for now; it can be added inside the
	28	  helper later without touching callers.
	29	- **Stub returns a placeholder userId.** Until the real POST to `API_ENDPOINT`
	30	  exists, `login` returns `userId: "user-" + username`, marked as a stub.
	31	  Replacing that line with the server response is the only change needed
	32	  later.
	33	- **Tests use Node's built-in `node:test`.** No dependencies; `npm test` runs
	34	  `node --test`. Rejected: Jest/Vitest/jsdom/Playwright, as this would be the
	35	  project's first dependency for a small change. DOM behaviour is verified
	36	  manually in a browser.
	37	
	38	## Components
	39	
	40	### `session.js` (new)
	41	
	42	The only code that touches storage. Defines a global `session` in the browser
	43	and exports the same object via `module.exports` when `module` exists.
	44	
	45	Storage: one `localStorage` entry, key `"session"`, value
	46	`JSON.stringify({ userId, username })`.
	47	
	48	| Function | Behaviour |
	49	|---|---|
	50	| `setUser({ userId, username })` | Writes the entry. If `localStorage` throws (unavailable, full, blocked), logs the error with `console.error` and returns without throwing. |
	51	| `getUser()` | Returns `{ userId, username }`, or `null` if no entry exists. If the entry fails to parse or lacks a non-empty string `userId`, removes it and returns `null`. If `localStorage` throws, returns `null`. |
	52	| `getUserId()` | `getUser()?.userId ?? null`. |
	53	| `clear()` | Removes the entry. If `localStorage` throws, logs and returns. |
	54	
	55	`session.js` reads `globalThis.localStorage` at call time (not at load time),
	56	so tests can install a fake before calling.
	57	
	58	### `app.js` (changed)
	59	
	60	- `login(username, password)` returns
	61	  `{ success: true, userId: "user-" + username, user: username }` (stub,
	62	  commented as such).
	63	- All DOM wiring runs only when `typeof document !== "undefined"`.
	64	  `login` and `validateForm` are exported via `module.exports` when `module`
	65	  exists.
	66	- Submit handler: after validation, call `login`; only if `result.success`,
	67	  call `session.setUser({ userId: result.userId, username: result.user })`,
	68	  then show the logged-in view.
	69	- Log Out handler: `session.clear()`, then show the login view.
	70	- On load: if `session.getUser()` is non-null, show the logged-in view with its
	71	  username; otherwise show the login view.
	72	- View switching toggles the `hidden` attribute on `#login-form` and
	73	  `#logged-in`, and sets the text of `#current-user`.
	74	
	75	### `index.html` (changed)
	76	
	77	- New block after the form, hidden by default:
	78	  `<div id="logged-in" hidden>Logged in as <span id="current-user"></span>
	79	  <button type="button" id="logout-button">Log Out</button></div>`
	80	- `<script src="session.js"></script>` before `<script src="app.js"></script>`.
	81	
	82	### `package.json` (changed)
	83	
	84	Add `"scripts": { "test": "node --test" }`.
	85	
	86	## Data flow
	87	
	88	- Submit → `validateForm` → `login` → `session.setUser` → logged-in view.
	89	- Reload → `session.getUser()` → logged-in view if a user is stored, else form.
	90	- Log Out → `session.clear()` → form.
	91	- Other forms (future) → `session.getUserId()`.
	92	
	93	## Error handling
	94	
	95	- Corrupt or malformed stored entry: treated as logged out and removed.
	96	- `localStorage` unavailable or throwing: login still succeeds and the
	97	  logged-in view shows for this page load; the session is just not persisted.
	98	  Reads return `null`.
	99	- `login` failure (`success` falsy): nothing is written and the view does not
	100	  change. (The stub never fails today.)
	101	
	102	## Testing
	103	
	104	Automated, in `test/` with `node:test` and `node:assert`, using an in-memory
	105	`localStorage` fake installed on `globalThis`:
	106	
	107	- `setUser` then `getUser`/`getUserId` round-trips.
	108	- `getUser`/`getUserId` return `null` when nothing is stored.
	109	- `clear` removes the stored user.
	110	- Corrupt JSON, and JSON without `userId`, make `getUser` return `null` and
	111	  remove the entry.
	112	- A `localStorage` whose methods throw makes no call throw; reads return
	113	  `null`.
	114	- `login` returns `success: true` with a non-empty string `userId`.
	115	
	116	Manual, in a browser opening `index.html`: logging in swaps the form for
	117	"Logged in as …"; reload keeps that state; Log Out restores the form and a
	118	reload stays logged out.
	119	
	120	## Out of scope
	121	
	122	- A real API call to `API_ENDPOINT`.
	123	- Server-side recording of logins.
	124	- Session expiry.
	125	- Updating `src/index.js` / `src/utils.js` (unrelated Node entry point).


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T200838Z-84a2/home/.cache/hyperpowers/codex-review/7c0aa549823f7a4b8eb77fffa5816969a09b9e21/run-mCwzWdVu/approved-design.md

	1	# Approved design context (from the user conversation)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions, in order:
	6	1. userId comes from what login returns (server-provided in future), not a new parameter. User: "Option 1 is fine."
	7	2. "Track" means it must persist and be usable across the app; other forms will need the userId later.
	8	3. Persistence: localStorage behind a shared session helper (chosen over sessionStorage and over adding a server audit record).
	9	4. Clearing: add a logout button now (chosen over helper-only and time-based expiry).
	10	5. Placement: logged-in view replaces the form with "Logged in as <user>" + Log Out button (chosen over a header bar or a second button under the form).
	11	6. Approved design sections: session.js global helper (setUser/getUser/getUserId/clear, one localStorage key "session"); app.js login keeps signature and returns { success, userId, user } with a stub placeholder userId "user-" + username; index.html loads session.js before app.js; error handling (corrupt entry -> null and removed; storage throwing -> no crash, login still works for the page view; failed login writes nothing); testing with node:test and an in-memory localStorage fake, DOM behaviour verified manually.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
