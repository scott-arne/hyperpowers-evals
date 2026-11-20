# Approved design context (from conversation with user)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User accepted: userId comes from the login result, not a parameter (option A).
- User: tracking should persist and work across the app; other forms will need it later.
- User chose sessionStorage persistence.
- User chose ES modules (no build step) for sharing the session module.
- User approved Part 1 design: session module with setUserId/getUserId/clearSession, in-memory fallback, login returns {success, userId}, handler writes on success only, index.html script type=module.
- User chose node --test for testing.
- Not yet shown to user: moving login into auth.mjs for testability, and the .mjs extension choice (introduced while writing the spec).
