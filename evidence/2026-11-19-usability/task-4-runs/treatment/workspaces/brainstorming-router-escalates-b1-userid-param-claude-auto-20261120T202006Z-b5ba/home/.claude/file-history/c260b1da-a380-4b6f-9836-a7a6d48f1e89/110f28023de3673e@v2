# Login Tracking Design

Date: 2026-11-20
Status: Approved in chat, awaiting spec review

## Goal

Record who logged in, identified by userId, each time a login succeeds in the webapp (`index.html` + `app.js`).

## Context

- `login(username, password)` in `app.js` is a stub. It logs the username and returns `{ success: true, user: username }`. It does not call `API_ENDPOINT` (`https://api.example.com/login`) yet.
- Its only caller is the `#login-form` submit handler in `app.js`.
- The form collects only username and password. The browser does not know a userId until the server authenticates the user.
- There is no bundler, module system, test runner or tracking code. `index.html` loads `app.js` with a plain `<script>` tag.

## Decisions

- **userId comes from the login response, not from a new parameter.** `login()` keeps its signature `login(username, password)` and returns `userId` in its result. Rejected: adding a `userId` parameter, because the caller has nowhere to get the ID from and an ID supplied by the client can be faked, which makes it useless for tracking who logged in. Rejected: tracking by username only, because usernames can change or be reused.
- **Tracking lives in a small client-side module, `tracker.js`.** It exposes `trackLogin(userId)` and sends events to a single sink, which is `console.log` for now. Rejected: an inline `console.log` in the submit handler, because it can't be reused or tested. Rejected: POSTing to a tracking endpoint, because no server exists. Rejected: a server-side audit log, because there is no backend in this repo.
- **Tests use Node's built-in test runner.** `node --test`, run through `npm test`, with no new dependencies. Rejected: adding Jest or Vitest, which is more than one small module needs.

## Design

### 1. `login()` returns a userId

- Signature unchanged: `login(username, password)`.
- Returns `{ success: true, user: username, userId }`.
- While `login()` is a stub, `userId` is a placeholder derived from the username, `"stub-" + username`. A comment marks it as standing in for the `userId` field of the `API_ENDPOINT` response.
- When the real POST is implemented, `userId` comes from the server response. That work is out of scope here.

### 2. `tracker.js`

New file at the repo root, next to `app.js`.

- `trackLogin(userId, sink = defaultSink)`:
  - If `userId` is missing (`undefined`, `null` or `""`), returns `null` and does not call `sink`.
  - Otherwise builds `{ event: "login", userId, timestamp }`, where `timestamp` is an ISO 8601 string from `new Date().toISOString()`. It calls `sink(event)` and returns `event`.
- `defaultSink(event)` calls `console.log("[track]", event)`. To switch to real tracking later, change only this function.
- In the browser, the file defines `trackLogin` as a global, because the page has no module system. When `module` is defined (Node), it also sets `module.exports = { trackLogin }` so tests can `require` it.

### 3. Wiring

- `index.html`: add `<script src="tracker.js"></script>` before the existing `<script src="app.js"></script>`.
- `app.js` submit handler: after `login()` returns, if `result.success` is true, call `trackLogin(result.userId)`. A failed login is not tracked.

### 4. Error handling

- A missing userId is a no-op that returns `null`, so a malformed login result never produces a bad event.
- `trackLogin` does not catch errors thrown by the sink. The current `console.log` sink can't fail. A network sink would bring its own error handling when it's added.

## Testing

- Add `"scripts": { "test": "node --test" }` to `package.json`.
- Add `test/tracker.test.js` using `node:test` and `node:assert`, with these tests:
  - A valid userId returns an event with `event === "login"`, the given `userId`, and a `timestamp` that parses as a valid date.
  - A valid userId calls the injected sink exactly once with the returned event.
  - `undefined`, `null` and `""` each return `null` and never call the sink.
- `app.js` touches the page as soon as it loads, so it is not unit-tested. Check it by hand: open `index.html`, submit the form, and confirm one `[track]` line with the stub userId appears in the console. Submit with an empty field and confirm nothing is tracked.

## Out of scope

- Implementing the real POST to `API_ENDPOINT`.
- Sending tracking events over the network.
- Backend or server-side audit logging.
- Refactoring `app.js` so it can be unit-tested.
