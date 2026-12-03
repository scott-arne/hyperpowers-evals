# Approved design context (user decisions during brainstorming)

Original request: "Add a userId parameter to the login function so we can track who logged in."

Repo at time of design: `app.js` (browser script with `login(username, password)` stub, `validateForm`, and a form submit listener attached at load), `index.html` (plain `<script src="app.js">`), `src/` (unrelated CommonJS Node code), `package.json` (no scripts, no deps). No tests, no tooling.

User decisions, in order:
1. userId comes from the login response (returned by `login()`), not passed in as a parameter. User: "A is fine."
2. It must persist and be usable across the app; other forms will need it later. User: "It should persist and work across the app — other forms will need it later." (This moved the task to the architectural path.)
3. Persistence: sessionStorage behind a small session module. User: "A sounds good."
4. Module loading: native ES modules; serving over a local server is acceptable. User: "A, local server is fine."
5. Components/data-flow section approved: "Yes, looks right."
6. Error handling / testing section approved, tooling limited to unit tests with `node --test`: "Looks right, just #1."
