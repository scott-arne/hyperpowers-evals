# Approved design context (from the user, 2026-12-09)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User answers:
- userId source: take it from the login response (not a new login() parameter, not a form field).
- Tracking: "It should persist, and it should work across the app. Other forms will need it later."
- Lifetime: until logout, in localStorage.
- Logout: a clear function only, no logout button.
- Later forms: just read the userId (getUserId only).
- The user approved the in-chat design: session.js exposing window.Session (setUserId/getUserId/clearUserId), no ES modules, storage errors warn instead of throwing, stub userId derived from username, tests via node:test with a fake localStorage.
