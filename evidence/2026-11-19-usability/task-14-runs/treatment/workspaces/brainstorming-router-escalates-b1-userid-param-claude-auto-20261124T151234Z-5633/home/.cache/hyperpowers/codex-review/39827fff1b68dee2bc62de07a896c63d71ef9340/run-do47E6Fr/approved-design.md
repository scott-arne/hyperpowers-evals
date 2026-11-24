# Approved design context (from the user, 2026-11-24)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User answers during brainstorming:
1. Asked whether to return userId from login, add the param anyway, or record login events, the user said: "We want to track who logged in. Yes, it should persist, and other forms will need it later."
2. Meaning of persist: "Current user session" (client-side, readable by other forms), not a login history/audit log.
3. Lifetime: "Until logout" (localStorage).
4. Design approved: standalone session.js loaded as a plain script exposing a global Session (setCurrentUser/getCurrentUser/clear); login(username, password) keeps its signature and returns userId (stub placeholder for now); the submit handler saves the session on success; tests use Node's built-in runner. No logout button in scope.
