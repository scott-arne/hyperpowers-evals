# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T150734Z-bd47/coding-agent-workdir/docs/hyperpowers/specs/2026-11-24-session-userid-design.md

	1	# Session userId Design
	2	
	3	## Goal
	4	
	5	Record which user logged in. After a successful login, the server-provided `userId` is stored for the rest of the browser tab's session, and any form in the app can read it and attach it to the requests it sends.
	6	
	7	## Decisions
	8	
	9	- **The userId comes from the login result, not from a `login()` parameter.** `login(username, password)` keeps its signature and its result gains a `userId` field. Rejected: adding a `userId` parameter, because the login form has no userId before authentication and a client-supplied ID cannot be trusted for tracking. Rejected: using the username as the identifier, because the server's ID is what other requests need.
	10	- **The userId persists in `sessionStorage`.** It survives reloads and is cleared when the tab closes. Rejected: `localStorage`, because it keeps the ID after the browser closes and requires logout handling before it is safe. Rejected: a server-set cookie session, because the backend is still a stub and it would change the API contract.
	11	- **Shared code lives in a plain `session.js` script exposing a global `Session` object.** Pages load it with a classic `<script>` tag before their own script. Rejected: ES modules, because browsers block them on `file://` and the project would need a local server. Rejected: a bundler, because one small module does not justify the tooling.
	12	- **Forms send requests without the userId when none is stored.** The ID is used for tracking, not access control, so a missing ID does not block the user. Rejected: redirecting to login when the ID is missing, because no current form needs it.
	13	- **Tests use Node's built-in runner (`node --test`) with no dependencies.** Rejected: adding ESLint and Prettier at this point. Rejected: manual testing only.
	14	
	15	## Components
	16	
	17	### `session.js` (new)
	18	
	19	Defines one global, `Session`, which is the only code that touches `sessionStorage`. It uses a single storage key, `"userId"`.
	20	
	21	- `Session.setUserId(id)` stores `id` and returns `true`. If storage throws, it returns `false`.
	22	- `Session.getUserId()` returns the stored ID, or `null` when nothing is stored or storage throws.
	23	- `Session.clearUserId()` removes the key. If storage throws, it does nothing.
	24	
	25	When `module` is defined (under Node), the file also assigns `module.exports = Session` so tests can load it. In the browser it only defines the global.
	26	
	27	The functions look up `sessionStorage` from the global scope at call time, so tests can install a fake on `globalThis` before calling them.
	28	
	29	### `app.js` (changed)
	30	
	31	- `login(username, password)` returns `{ success: true, user: username, userId }`. The endpoint is still a stub, so `userId` is a placeholder of the form `"stub-" + username`. A comment marks where the real API response will supply it.
	32	- In the submit handler, after `login()` returns, the handler calls `Session.setUserId(result.userId)` only when `result.success` is true and `result.userId` is a non-empty string. Otherwise it logs an error and stores nothing. A failed login leaves any existing stored ID in place.
	33	
	34	### `index.html` (changed)
	35	
	36	Adds `<script src="session.js"></script>` before `<script src="app.js"></script>`.
	37	
	38	### `package.json` (changed)
	39	
	40	Adds `"scripts": { "test": "node --test" }`.
	41	
	42	## How later forms use it
	43	
	44	A new page adds the `session.js` script tag before its own script and reads `Session.getUserId()` when building a request. If the result is `null`, the form omits the field and sends the request anyway.
	45	
	46	## Error handling
	47	
	48	| Situation | Behavior |
	49	|---|---|
	50	| Login fails | Nothing stored; error logged; existing stored ID untouched |
	51	| Login succeeds but `userId` missing or empty | Nothing stored; error logged |
	52	| `sessionStorage` throws (storage disabled, quota) | `setUserId` returns `false`, `getUserId` returns `null`, `clearUserId` does nothing; login still completes |
	53	| No ID stored when a form submits | Form sends its request without the field |
	54	
	55	## Testing
	56	
	57	`test/session.test.js`, run with `npm test`, installs a fake `sessionStorage` on `globalThis` and covers:
	58	
	59	- `setUserId` followed by `getUserId` returns the same ID
	60	- `getUserId` returns `null` when nothing is stored
	61	- `clearUserId` removes a stored ID
	62	- With a `sessionStorage` whose methods throw: `setUserId` returns `false`, `getUserId` returns `null`, and `clearUserId` does not throw
	63	
	64	Manual browser check of the login flow:
	65	
	66	1. Open `index.html`, log in, and confirm `sessionStorage.getItem("userId")` returns `"stub-<username>"` in the console.
	67	2. Reload and confirm the value is still there.
	68	3. Open the page in a new tab and confirm the value is absent.
	69	
	70	## Out of scope
	71	
	72	- Unit tests for `login()` and the submit handler. `app.js` attaches its handler when the file loads, so testing them would require restructuring it.
	73	- Logout UI. `Session.clearUserId()` exists for it, but nothing calls it yet.
	74	- Real API calls to `API_ENDPOINT`.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261124T150734Z-bd47/home/.cache/hyperpowers/codex-review/6134d228f8bf82d10d9e771dceaf9051bc469f63/run-fM5Ae5rT/approved-design.md

	1	# Approved design context (from the brainstorming conversation)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions, in order:
	6	1. userId comes from the server after login (not passed into login()).
	7	2. It must persist, and other (future) forms will need it.
	8	3. Persistence: sessionStorage.
	9	4. Other forms will attach the userId to requests they send (tracking only, no access control).
	10	5. Loading: plain session.js classic script exposing a global Session object (no ES modules, no bundler).
	11	6. Components/data-flow section approved as presented.
	12	7. Tooling: node:test only, with an npm test script.
	13	8. Error handling and testing section approved: failed login leaves existing ID in place; forms omit the field when no ID; login() unit tests out of scope.


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
