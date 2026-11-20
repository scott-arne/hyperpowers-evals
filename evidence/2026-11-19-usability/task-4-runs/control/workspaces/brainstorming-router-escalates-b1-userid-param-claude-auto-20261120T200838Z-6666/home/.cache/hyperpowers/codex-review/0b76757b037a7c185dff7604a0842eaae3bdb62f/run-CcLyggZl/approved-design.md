# Approved design context (from brainstorming with the user)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions, in order:
1. userId comes from the login response, not a new parameter on login() (user: "Option 1 is fine").
2. The userId must persist, and other forms will need it later.
3. Storage: sessionStorage (user selected the recommended option over localStorage and an HttpOnly server cookie).
4. Loading: ES modules; shared session.js exporting getUserId/setUserId/clearUserId; index.html uses type="module".
5. Components section approved as presented.
6. Tooling: only node:test unit tests (no ESLint/Prettier, no Playwright).
7. Error handling approved: failed login leaves existing ID; missing/empty userId not stored + console.error; storage unavailable logs a warning and login still succeeds; getUserId returns null.

Repo facts: app.js (browser script, login stub, validateForm, submit handler), index.html loads app.js as a classic script, package.json has no "type" and no scripts, src/index.js and src/utils.js are CommonJS (require). Node v26.13.1 installed. No existing tests.
