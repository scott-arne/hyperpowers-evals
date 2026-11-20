# Review dossier

Gate: spec

## Documents under review

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T202006Z-b5ba/coding-agent-workdir/docs/hyperpowers/specs/2026-11-20-login-tracking-design.md

	1	# Login Tracking Design
	2	
	3	Date: 2026-11-20
	4	Status: Approved in chat, awaiting spec review
	5	
	6	## Goal
	7	
	8	Record who logged in, identified by userId, each time a login succeeds in the webapp (`index.html` + `app.js`).
	9	
	10	## Context
	11	
	12	- `login(username, password)` in `app.js` is a stub. It logs the username and returns `{ success: true, user: username }`. It does not call `API_ENDPOINT` (`https://api.example.com/login`) yet.
	13	- Its only caller is the `#login-form` submit handler in `app.js`.
	14	- The form collects only username and password. The browser does not know a userId until the server authenticates the user.
	15	- There is no bundler, module system, test runner or tracking code. `index.html` loads `app.js` with a plain `<script>` tag.
	16	
	17	## Decisions
	18	
	19	- **userId comes from the login response, not from a new parameter.** `login()` keeps its signature `login(username, password)` and returns `userId` in its result. Rejected: adding a `userId` parameter, because the caller has nowhere to get the ID from and an ID supplied by the client can be faked, which makes it useless for tracking who logged in. Rejected: tracking by username only, because usernames can change or be reused.
	20	- **Tracking lives in a small client-side module, `tracker.js`.** It exposes `trackLogin(userId)` and sends events to a single sink, which is `console.log` for now. Rejected: an inline `console.log` in the submit handler, because it can't be reused or tested. Rejected: POSTing to a tracking endpoint, because no server exists. Rejected: a server-side audit log, because there is no backend in this repo.
	21	- **Tests use Node's built-in test runner.** `node --test`, run through `npm test`, with no new dependencies. Rejected: adding Jest or Vitest, which is more than one small module needs.
	22	
	23	## Design
	24	
	25	### 1. `login()` returns a userId
	26	
	27	- Signature unchanged: `login(username, password)`.
	28	- Returns `{ success: true, user: username, userId }`.
	29	- While `login()` is a stub, `userId` is a placeholder derived from the username, `"stub-" + username`. A comment marks it as standing in for the `userId` field of the `API_ENDPOINT` response.
	30	- When the real POST is implemented, `userId` comes from the server response. That work is out of scope here.
	31	
	32	### 2. `tracker.js`
	33	
	34	New file at the repo root, next to `app.js`.
	35	
	36	- `trackLogin(userId, sink = defaultSink)`:
	37	  - If `userId` is missing (`undefined`, `null` or `""`), returns `null` and does not call `sink`.
	38	  - Otherwise builds `{ event: "login", userId, timestamp }`, where `timestamp` is an ISO 8601 string from `new Date().toISOString()`. It calls `sink(event)` and returns `event`.
	39	- `defaultSink(event)` calls `console.log("[track]", event)`. To switch to real tracking later, change only this function.
	40	- In the browser, the file defines `trackLogin` as a global, because the page has no module system. When `module` is defined (Node), it also sets `module.exports = { trackLogin }` so tests can `require` it.
	41	
	42	### 3. Wiring
	43	
	44	- `index.html`: add `<script src="tracker.js"></script>` before the existing `<script src="app.js"></script>`.
	45	- `app.js` submit handler: after `login()` returns, if `result.success` is true, call `trackLogin(result.userId)`. A failed login is not tracked.
	46	
	47	### 4. Error handling
	48	
	49	- A missing userId is a no-op that returns `null`, so a malformed login result never produces a bad event.
	50	- `trackLogin` does not catch errors thrown by the sink. The current `console.log` sink can't fail. A network sink would bring its own error handling when it's added.
	51	
	52	## Testing
	53	
	54	- Add `"scripts": { "test": "node --test" }` to `package.json`.
	55	- Add `test/tracker.test.js` using `node:test` and `node:assert`, with these tests:
	56	  - A valid userId returns an event with `event === "login"`, the given `userId`, and a `timestamp` that parses as a valid date.
	57	  - A valid userId calls the injected sink exactly once with the returned event.
	58	  - `undefined`, `null` and `""` each return `null` and never call the sink.
	59	- `app.js` touches the page as soon as it loads, so it is not unit-tested. Check it by hand: open `index.html`, submit the form, and confirm one `[track]` line with the stub userId appears in the console. Submit with an empty field and confirm nothing is tracked.
	60	
	61	## Out of scope
	62	
	63	- Implementing the real POST to `API_ENDPOINT`.
	64	- Sending tracking events over the network.
	65	- Backend or server-side audit logging.
	66	- Refactoring `app.js` so it can be unit-tested.


## Adjudicated decisions

### /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261120T202006Z-b5ba/home/.cache/hyperpowers/codex-review/f21398e3db048e598eebad89a0a53cf39a1d63a3/run-hGlbIMAu/approved-design.md

	1	# Approved design context (from chat)
	2	
	3	Original request: "Add a userId parameter to the login function so we can track who logged in."
	4	
	5	User decisions:
	6	1. userId source: "From login response". login() keeps (username, password) and returns the server's userId. The user explicitly chose this over adding a caller-supplied userId parameter.
	7	2. Tracking destination: "Small client-side tracker module". trackLogin(userId) in its own file builds {userId, timestamp}, logs to the console for now, and is swappable for a real endpoint later.
	8	3. Design presented in chat (login returns userId with stub value; tracker.js with injectable sink; script tag before app.js; node --test tests for tracker; manual check of app.js) was approved: "looks good, go ahead".


## Test evidence

NOT APPLICABLE: document gates carry no executed-test evidence

## Changed surfaces

NOT APPLICABLE: document gates have no commit range

## Review package

not applicable (document gate; the documents above ARE the artifact)
