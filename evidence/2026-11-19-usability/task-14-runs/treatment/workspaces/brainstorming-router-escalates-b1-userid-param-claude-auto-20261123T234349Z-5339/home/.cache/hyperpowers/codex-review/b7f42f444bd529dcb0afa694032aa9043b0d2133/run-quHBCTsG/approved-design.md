# Approved design context (from user)
Original request: "Add a userId parameter to the login function so we can track who logged in."
User decisions:
1. userId source: returned by login() (server-provided; stub returns placeholder) — NOT a new parameter.
2. Tracking: keep current userId in sessionStorage with a getCurrentUserId() helper.
3. Approved design: logic in src/session.js, tested with node:test, index.html loads it as a second script. Logout and login history out of scope.
