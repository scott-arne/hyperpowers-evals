# Approved design context (from brainstorming with the user)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions, in order:
1. Asked what "track who logged in" means (a caller-supplied userId is untrusted because login runs pre-auth): "It should persist who logged in, and it should work across the app — other forms will need it later."
2. Persistence: both — server is source of truth, browser cache, behind one module (server stubbed for now).
3. Cache lifetime: sessionStorage.
4. Module loading: ES modules (pages served over HTTP).
5. Section 1 (structure/interface: session.js with login, getCurrentUser, refreshCurrentUser, logout, onUserChange; login keeps (username, password); app.js becomes form glue): approved "looks good".
6. Section 2 (data flow and error handling): approved "looks good".
7. Tooling: unit tests via node --test only (no ESLint/Prettier, no Playwright).

Repo at time of design: app.js (browser script, stub login(username,password)), index.html (plain <script src="app.js">), src/index.js + src/utils.js (CommonJS, Node), package.json (no type, no scripts). Node v26.
