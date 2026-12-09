# Approved design context (from the brainstorming conversation)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User answers:
- userId source: returned by login (login keeps (username, password) and returns { success, user, userId }); the stub fabricates it until a real API exists.
- Tracking: "It should persist and work across the app; other forms will need it later."
- Lifetime: until the tab closes (sessionStorage).
- Clearing: a clearCurrentUser() helper, no UI.
- Access: a new session.js plain script loaded before app.js exposing one global with getCurrentUserId / setCurrentUserId / clearCurrentUser.

User approved the in-chat design (stand-in id derived from username, node:test for tests, no guard for other forms) with "looks good, go ahead".
