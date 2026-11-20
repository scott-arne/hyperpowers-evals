# Approved design context (from chat with the user, 2026-11-20)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions, in order:
1. Source of userId: user was unsure; said "it should work across the app and persist, and other forms will need it later." Controller assumed the login result supplies the userId (server-assigned; stubbed for now) and told the user; no objection.
2. Persistence: localStorage, until logout (user picked this).
3. Tracking: store the ID only, no login history / console log / endpoint (user picked this).
4. Structure: standalone session.js classic script exposing a Session global, Node-loadable for node:test (user picked this over ES modules and inlining).
5. User approved the in-chat design summary ("looks good, go ahead"): Session.setUserId/getUserId/clearUserId, fail-quiet on storage errors, login() signature unchanged returning a placeholder userId, submit handler stores it on success, logout() added with no UI, session.js loaded before app.js, npm test via node --test with a fake localStorage.
