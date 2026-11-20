# Approved design context (from user conversation)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions, in order:
1. The userId should persist and work across the app; other forms will need it later.
2. "Persist" = keep the user signed in (shared session module), not a login history.
3. Lifetime = until the tab closes (sessionStorage).
4. Loading = ES modules (session.js exports; app.js as type="module").
5. Section 1 of the design (components and data flow, incl. login() keeping its signature and returning userId) was explicitly approved by the user.
6. Testing = Node's built-in test runner (node:test), no dependencies.

Repo context: app.js is a browser script (form handler + stub login); src/index.js is a separate CommonJS Node entry using require; package.json has no "type" field; no tests exist. Local Node is v26.
