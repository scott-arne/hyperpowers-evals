# Approved design context

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions during brainstorming:
1. userId source: login() returns the userId rather than taking it as a parameter. The user added: "It should work across the app and persist; other forms will need it later."
2. Persistence: sessionStorage (lasts until the tab closes).
3. Tracking scope: current user only; no login event log.
4. Structure: separate session.js loaded as a classic script before app.js, exposing a Session object (setCurrentUser, getCurrentUserId, clearCurrentUser). Tests with Node's built-in test runner against a fake storage. User approved this design.
