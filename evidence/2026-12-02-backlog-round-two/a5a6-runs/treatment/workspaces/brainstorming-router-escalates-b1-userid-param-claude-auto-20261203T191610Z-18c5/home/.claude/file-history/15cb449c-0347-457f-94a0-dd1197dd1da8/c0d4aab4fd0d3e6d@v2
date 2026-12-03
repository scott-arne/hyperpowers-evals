# Approved design context (from the user)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions during brainstorming:
- userId source: login() returns it (not passed in), because the only caller (login form) has no ID before login.
- Tracking: "It should persist, and other forms will need it later."
- Persistence: localStorage.
- Logout: provide a clearUserId() function only; no logout button.
- Approach: separate session.js plain script exposing a global Session object, loaded before app.js; stub uses username as placeholder userId; node:test unit tests with a fake localStorage.
- User approved the in-chat design: "looks good, go ahead".

Repo: static page index.html + app.js (plain script), package.json with no test script, no backend.
