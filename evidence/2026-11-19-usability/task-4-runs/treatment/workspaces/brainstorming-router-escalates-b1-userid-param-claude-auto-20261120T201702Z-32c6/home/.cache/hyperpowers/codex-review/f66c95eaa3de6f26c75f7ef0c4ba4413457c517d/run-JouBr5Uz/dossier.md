# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T201702Z-32c6/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-persistent-user-id-design.md

	1	# Persistent user ID after login — design
	2	
	3	## Goal
	4	
	5	Know who logged in. After a successful login, the app keeps the user's ID in
	6	the browser until an explicit logout, and any page or form in the app can read
	7	it. Other forms will need it later.
	8	
	9	## Decisions
	10	
	11	- **login() returns the userId instead of taking it as a parameter.** Chosen:
	12	  `login(username, password)` keeps its signature and returns
	13	  `{ success, user, userId }`. Rejected: a `userId` parameter, because before
	14	  login the client has no verified ID, so a passed-in value is an unchecked
	15	  claim that anyone could fake. Also rejected: server-only tracking, because
	16	  the backend is a stub and other forms need the ID on the client now.
	17	- **localStorage, kept until logout.** Chosen: localStorage, so the ID survives
	18	  reloads, new tabs and browser restarts. Rejected: sessionStorage (cleared
	19	  when the tab closes and not shared between tabs, so users log in more often)
	20	  and a server-set HttpOnly cookie (needs a real API that doesn't exist yet).
	21	  Accepted cost: on a shared computer the user stays logged in until someone
	22	  logs out.
	23	- **logout() function only, no UI.** Chosen: `Session.logout()` with no logout
	24	  button. Rejected: adding a button to `index.html` now, which would design
	25	  page UI before the other forms exist.
	26	- **A plain `session.js` script exposing a global `Session`.** Chosen: it
	27	  matches how the app loads scripts today, with no build step and no server.
	28	  Rejected: ES modules, which would change how every script loads and stop the
	29	  app running from `file://`.
	30	- **login() stays free of side effects; the caller saves the ID.** Chosen: the
	31	  submit handler calls `Session.setUserId(result.userId)`. Rejected: having
	32	  `login()` write to storage itself, which makes it harder to test. Accepted
	33	  cost: any future login path must also call `Session.setUserId`.
	34	- **Tests use node:test with no new dependencies.** Chosen: Node's built-in
	35	  runner, run by `npm test`. Rejected: Jest + jsdom (adds dependencies and
	36	  config to a repo that has none) and manual-only checks (nothing guards the
	37	  forms that will depend on this later). Accepted cost: the browser form
	38	  wiring has no automated test.
	39	
	40	## Components
	41	
	42	### `session.js` (new, repo root)
	43	
	44	- `createSession(storage)` returns an object with:
	45	  - `setUserId(id)`: saves `id` under the key `userId`. Throws a `TypeError`
	46	    if `id` isn't a string or is empty.
	47	  - `getUserId()`: returns the saved string, or `null`.
	48	  - `logout()`: removes the key.
	49	- Storage failure: if a call to `storage` throws, log one `console.warn` and
	50	  keep the value in memory for the rest of the page's life. Set, get and
	51	  logout keep working, but the ID won't survive a reload.
	52	- Browser: when `window` exists, define `window.Session =
	53	  createSession(window.localStorage)`. Reading `window.localStorage` can
	54	  itself throw, so a failure there also switches to in-memory mode.
	55	- Node: when `module` exists, `module.exports = { createSession }`.
	56	- No other dependencies.
	57	
	58	### `app.js` (changed)
	59	
	60	- On success `login(username, password)` returns
	61	  `{ success: true, user: username, userId: "user-" + username }`. A comment
	62	  marks the userId as a stub for the ID the real API at `API_ENDPOINT` will
	63	  return.
	64	- In the submit handler, after `login()`:
	65	  `if (result.success) Session.setUserId(result.userId);`
	66	- The form wiring sits inside `if (typeof document !== "undefined")`, so the
	67	  file can be loaded in Node.
	68	- When `module` exists, `module.exports = { login, validateForm }`.
	69	- `validateForm` and the existing console logging don't change.
	70	
	71	### `index.html` (changed)
	72	
	73	- Add `<script src="session.js"></script>` before
	74	  `<script src="app.js"></script>`.
	75	
	76	### Future pages
	77	
	78	- Load `session.js` before the page's own script, then call
	79	  `Session.getUserId()`. A `null` result means nobody is logged in.
	80	
	81	## Data flow
	82	
	83	1. The user submits the login form.
	84	2. `validateForm` passes, and `login()` returns `{ success: true, userId }`.
	85	3. The handler calls `Session.setUserId(userId)`, which writes to
	86	   localStorage.
	87	4. Any page that loads later calls `Session.getUserId()` and gets the ID back.
	88	5. `Session.logout()` removes the ID, after which `getUserId()` returns
	89	   `null`.
	90	
	91	## Testing
	92	
	93	- `package.json` gets `"scripts": { "test": "node --test" }`.
	94	- `test/session.test.js` uses a fake storage object (a `Map` with `getItem`,
	95	  `setItem` and `removeItem`) and checks that:
	96	  - `getUserId()` returns `null` at first
	97	  - after `setUserId("u1")`, `getUserId()` returns `"u1"`, and a second
	98	    `createSession` built on the same storage also returns `"u1"` (standing
	99	    in for a reload or another page)
	100	  - after `logout()`, `getUserId()` returns `null`
	101	  - `setUserId("")` and `setUserId(undefined)` throw `TypeError`
	102	  - with a storage object that throws on every call, set, get and logout
	103	    still work in memory, and `console.warn` is called
	104	- `test/app.test.js` checks that `login("alice", "pw")` returns
	105	  `{ success: true, user: "alice", userId: "user-alice" }`.
	106	- One manual browser check: log in, reload the page, and confirm that
	107	  `Session.getUserId()` in the console returns `"user-alice"`. Then run
	108	  `Session.logout()` and confirm it returns `null`.
	109	- Work test-first (TDD).
	110	
	111	## Out of scope
	112	
	113	- A logout button or any other UI change.
	114	- Real API calls, server-side sessions or authentication.
	115	- Changes to `src/` (the separate Node greeting code).


## Adjudicated decisions

NOT PROVIDED: flag not passed

## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
