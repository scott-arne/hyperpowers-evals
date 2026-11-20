# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T202237Z-9a9a/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-session-userid-design.md

	1	# Session userId Design
	2	
	3	Date: 2026-11-20
	4	Status: Approved in chat, pending spec review
	5	
	6	## Goal
	7	
	8	Record which user is logged in so that any part of the webapp, including forms
	9	that do not exist yet, can read the current user's ID. The ID persists across
	10	page reloads and browser restarts until logout.
	11	
	12	## Context
	13	
	14	The webapp is `index.html` plus `app.js`, loaded with a classic `<script>` tag.
	15	There is no bundler, no backend, and no test runner. `login(username, password)`
	16	in `app.js` is a stub that returns `{ success: true, user: username }` and is
	17	called from the `#login-form` submit handler after `validateForm` passes.
	18	
	19	The original request was to add a `userId` parameter to `login()`. That was
	20	rejected (see Decisions): the caller has no userId before login, and a
	21	client-supplied one cannot be trusted.
	22	
	23	## Decisions
	24	
	25	- **userId comes from the login result, not a parameter.** `login(username,
	26	  password)` keeps its signature and returns `userId` alongside `success` and
	27	  `user`. Rejected: `login(username, password, userId)`, because the submit
	28	  handler runs before authentication and has no trustworthy source for an ID.
	29	  Any client-supplied ID could be set to anything.
	30	- **Persist in localStorage until logout.** Rejected: sessionStorage (cleared
	31	  when the tab closes, more re-logins than wanted) and a server-issued HttpOnly
	32	  session cookie (secure, but needs a backend this repo does not have).
	33	- **Store the ID only, no login history.** Rejected: console logging of login
	34	  events (not a real record) and a POST to a tracking endpoint (no endpoint
	35	  exists, and the payload is unagreed).
	36	- **A standalone `session.js` classic script exposing a `Session` global.**
	37	  Rejected: ES modules (browsers refuse modules over `file://`, which changes
	38	  how the app is run) and inlining the functions in `app.js` (other forms could
	39	  not reuse them without depending on `app.js`).
	40	
	41	## Design
	42	
	43	### `session.js` (new, repo root beside `app.js`)
	44	
	45	Storage key: `"session.userId"`.
	46	
	47	| Function | Behavior |
	48	|----------|----------|
	49	| `Session.setUserId(id)` | Throws `TypeError` if `id` is not a non-empty string. Otherwise writes `id` to localStorage under the key. If the storage write throws, the error is swallowed and the function returns normally. |
	50	| `Session.getUserId()` | Returns the stored string, or `null` when nothing is stored, the stored value is an empty string, or storage access throws. |
	51	| `Session.clearUserId()` | Removes the key. If storage access throws, the error is swallowed. |
	52	
	53	Storage is resolved at call time from `globalThis.localStorage`, so tests can
	54	install a fake before calling. Accessing `globalThis.localStorage` itself can
	55	throw in some browsers when storage is blocked; that access is inside the same
	56	try/catch as the read or write.
	57	
	58	Export: in the browser the file assigns `globalThis.Session`. When
	59	`typeof module !== "undefined" && module.exports` is true (Node), it also sets
	60	`module.exports = Session`. No other globals are created; the implementation is
	61	wrapped in an IIFE.
	62	
	63	Failure stance: storage failures degrade to "logged out" rather than breaking the
	64	login form. Invalid input to `setUserId` is a programming error and throws.
	65	
	66	### `app.js` (modified)
	67	
	68	- `login(username, password)`: signature unchanged. The stub returns
	69	  `{ success: true, user: username, userId: "user-" + username }`. The
	70	  placeholder `userId` is replaced by the real API's value when the API exists.
	71	- Submit handler: after `const result = login(...)`, if `result.success` is
	72	  true, call `Session.setUserId(result.userId)`. The existing
	73	  `console.log("Login result:", result)` stays.
	74	- New `logout()` function: calls `Session.clearUserId()`. No UI calls it yet.
	75	
	76	### `index.html` (modified)
	77	
	78	Add `<script src="session.js"></script>` immediately before the existing
	79	`<script src="app.js"></script>`.
	80	
	81	### Testing
	82	
	83	- `package.json` gains `"scripts": { "test": "node --test" }`. No new
	84	  dependencies.
	85	- New `test/session.test.js` using `node:test` and `node:assert`. Before each
	86	  test it installs a fresh in-memory fake on `globalThis.localStorage`
	87	  (`getItem`, `setItem`, `removeItem`). Because `session.js` resolves storage
	88	  at call time, one `require` serves all tests.
	89	- Cases:
	90	  1. `getUserId()` returns `null` when nothing is stored.
	91	  2. `setUserId("u1")` then `getUserId()` returns `"u1"`.
	92	  3. `clearUserId()` after a set makes `getUserId()` return `null`.
	93	  4. `setUserId("")`, `setUserId(null)`, and `setUserId(42)` each throw
	94	     `TypeError`.
	95	  5. With a fake whose methods throw, `setUserId("u1")` and `clearUserId()` do
	96	     not throw, and `getUserId()` returns `null`.
	97	  6. With `globalThis.localStorage` deleted, `getUserId()` returns `null`.
	98	- `app.js` is not unit tested: it touches the DOM at load time and this spec
	99	  adds no DOM test harness. Its change is checked by hand: open `index.html`,
	100	  submit the form, and confirm `localStorage["session.userId"]` is
	101	  `"user-<username>"`.
	102	
	103	## Out of Scope
	104	
	105	- Login history or audit trail.
	106	- A logout button or any UI that calls `logout()`.
	107	- A backend, a real login API, or server-issued tokens or cookies.
	108	- Using the userId in any form other than login.
	109	
	110	## Security Note
	111	
	112	A userId in localStorage is an identifier, not a credential: any script on the
	113	page can read or change it. Nothing may treat it as proof of identity for
	114	authorization. Real authentication needs a server-issued token or HttpOnly
	115	cookie, which is a follow-up once a backend exists.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T202237Z-9a9a/home/.cache/hyperpowers/codex-review/55ddd94ccaa70c8e00d58e4367c2a4b1c0a36fe7/run-6ZpGSI03/approved-design.md

	1	# Approved design context (from chat with the user, 2026-11-20)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions, in order:
	6	1. Source of userId: user was unsure; said "it should work across the app and persist, and other forms will need it later." Controller assumed the login result supplies the userId (server-assigned; stubbed for now) and told the user; no objection.
	7	2. Persistence: localStorage, until logout (user picked this).
	8	3. Tracking: store the ID only, no login history / console log / endpoint (user picked this).
	9	4. Structure: standalone session.js classic script exposing a Session global, Node-loadable for node:test (user picked this over ES modules and inlining).
	10	5. User approved the in-chat design summary ("looks good, go ahead"): Session.setUserId/getUserId/clearUserId, fail-quiet on storage errors, login() signature unchanged returning a placeholder userId, submit handler stores it on success, logout() added with no UI, session.js loaded before app.js, npm test via node --test with a fake localStorage.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
