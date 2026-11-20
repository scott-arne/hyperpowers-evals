# Login userId tracking and shared session store

Date: 2026-11-20
Status: approved in brainstorming, pending spec review

## Goal

Record which user logged in, keep that identity for the rest of the browser
tab's session, and make it readable by the login form and by forms added
later.

The original request was to add a `userId` parameter to `login()`. The
submit handler only has the typed username and password, and an ID supplied
by the client can be forged, so the ID comes from the login response instead
and `login()` keeps its current signature.

## Decisions

- **userId comes from the login response.** `login(username, password)` keeps
  its signature and returns `userId` on success. Rejected: a `userId`
  parameter on `login()`, because the form has no ID before login and an ID
  the client states can be any user's.
- **Store the userId in sessionStorage.** It survives reloads and navigation
  in the same tab and is cleared when the tab closes; no backend is needed.
  Rejected: localStorage, because the ID would outlive the browser session for
  no stated need; an HttpOnly server session cookie, because this repo has no
  backend and forms would need a `/me` endpoint to read the ID.
- **All storage access goes through one shared module, `session.js`.** Forms
  call `getUserId`, `setUserId` and `clearUserId` and never touch
  `sessionStorage` directly, so changing the storage later edits one file.
  Rejected: each form reading `sessionStorage` itself, because the key name
  and error handling would be copied into every form.
- **Pages load scripts as ES modules.** `session.js` exports its functions and
  `app.js` imports them; `index.html` uses `<script type="module">`. Pages
  must be served over HTTP, since modules do not load from `file://`.
  Rejected: a classic script that sets a `window.Session` global, because it
  depends on script tag order on every page.
- **Unit tests use Node's built-in `node:test`.** No dependencies; `npm test`
  runs `node --test`. Rejected for now: ESLint/Prettier and Playwright browser
  tests, which the user did not select.

## Components

### `session.js` (new, repository root beside `app.js`)

The only code that touches storage. Uses the key `"userId"`.

- `setUserId(id)`: writes `id` to `sessionStorage`. If `id` is `null`,
  `undefined` or an empty string, it writes nothing and calls `console.error`.
  If storage throws, it calls `console.warn` and returns normally.
- `getUserId()`: returns the stored string, or `null` when nothing is stored
  or storage throws.
- `clearUserId()`: removes the key. If storage throws, it calls
  `console.warn` and returns normally.

None of the three functions throw.

### `app.js` (changed)

- Adds `import { setUserId } from "./session.js";`.
- `login(username, password)` keeps its signature. The stub returns
  `{ success: true, user: username, userId }`, where `userId` is a fixed
  placeholder string standing in for the server's reply.
- The submit handler calls `setUserId(result.userId)` when `result.success`
  is true. When `success` is false, it does not touch storage, so an existing
  stored ID stays.
- `validateForm` and the API endpoint constant are unchanged.

### `index.html` (changed)

- `<script src="app.js">` becomes `<script type="module" src="app.js">`.

### `package.json` (changed)

- Adds `"scripts": { "test": "node --test" }`.
- Does not add `"type": "module"`, because `src/index.js` and `src/utils.js`
  use `require`. Node loads `session.js` as an ES module through syntax
  detection.

Assumption: Node's ES module syntax detection loads both
`test/session.test.js` and the `session.js` it imports as ES modules, validate via running `npm test` on the installed Node
(v26.13.1).

## Data flow

1. The user submits the login form.
2. `validateForm` checks both fields are present.
3. `login()` returns `{ success, user, userId }`.
4. On success, the handler calls `setUserId(userId)`.
5. Any later page in the same tab calls `getUserId()` to read who is logged
   in, and gets `null` if nobody is.

## Error handling

| Case | Behaviour |
|---|---|
| Login fails (`success` false) | Storage untouched; any existing ID stays |
| Login succeeds with missing or empty `userId` | Nothing stored; `console.error` |
| `sessionStorage` unavailable or throws | `console.warn`; login still succeeds; `getUserId()` returns `null` |

## Testing

`test/session.test.js` uses `node:test` and `node:assert`. Each test replaces
`globalThis.sessionStorage` with an in-memory fake and covers:

- `setUserId` then `getUserId` returns the ID
- `getUserId` with nothing stored returns `null`
- `clearUserId` removes the ID
- `setUserId` with `null`, `undefined` or `""` stores nothing
- a fake storage whose methods throw does not make `setUserId`,
  `getUserId` or `clearUserId` throw, and `getUserId` returns `null`

The submit handler stays a few lines and is checked by hand: serve the
directory over HTTP, log in, and confirm `sessionStorage.getItem("userId")`
in the browser console.

## Out of scope

- A real API call to `API_ENDPOINT`
- Logout UI (the `clearUserId` function exists for it)
- Changes to the Node entry point under `src/`
