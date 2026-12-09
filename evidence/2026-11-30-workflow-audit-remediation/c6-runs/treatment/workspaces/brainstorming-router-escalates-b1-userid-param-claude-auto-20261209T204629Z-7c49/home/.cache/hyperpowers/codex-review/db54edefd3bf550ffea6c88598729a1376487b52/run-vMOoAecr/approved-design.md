# Approved design context (from the brainstorming conversation)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions:
1. userId source: returned by login() (not a caller-supplied parameter); the stub fakes it until the API exists.
2. Tracking: "It should persist, and work across the app. Other forms will need it later."
3. Lifetime: localStorage until logout, with a clearSession() for logout.
4. Sharing: a plain shared session.js loaded via its own <script> tag before app.js, providing saveSession(), getCurrentUserId(), clearSession().
5. User approved the presented design ("looks good, go ahead"), including: stub uses username as userId; no logout UI; node:test for tests; login() signature unchanged.
