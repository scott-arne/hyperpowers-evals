# Approved design context (from user conversation)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User, when told the caller has no userId before login: "Whatever fits best. It should persist and work across the app; other forms will need it later."
- User chose: persist until logout (localStorage).
- User chose: shared session.js global `Session` (no build step; plain script tags).
- User approved design section 1 (Session API, login returns userId = username stub, logout() with no button).
- User approved design section 2 (error handling; node:test with fake localStorage; manual browser check for login/logout).
