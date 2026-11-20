# Approved design context (from the user conversation)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions, in order:
1. userId comes from what login returns (server-provided in future), not a new parameter. User: "Option 1 is fine."
2. "Track" means it must persist and be usable across the app; other forms will need the userId later.
3. Persistence: localStorage behind a shared session helper (chosen over sessionStorage and over adding a server audit record).
4. Clearing: add a logout button now (chosen over helper-only and time-based expiry).
5. Placement: logged-in view replaces the form with "Logged in as <user>" + Log Out button (chosen over a header bar or a second button under the form).
6. Approved design sections: session.js global helper (setUser/getUser/getUserId/clear, one localStorage key "session"); app.js login keeps signature and returns { success, userId, user } with a stub placeholder userId "user-" + username; index.html loads session.js before app.js; error handling (corrupt entry -> null and removed; storage throwing -> no crash, login still works for the page view; failed login writes nothing); testing with node:test and an in-memory localStorage fake, DOM behaviour verified manually.
