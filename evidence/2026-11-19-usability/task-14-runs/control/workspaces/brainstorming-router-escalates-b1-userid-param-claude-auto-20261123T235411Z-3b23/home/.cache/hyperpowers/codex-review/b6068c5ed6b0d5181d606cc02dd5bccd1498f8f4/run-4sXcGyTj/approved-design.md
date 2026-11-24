# Approved design context (from chat with the user)

- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User accepted the recommendation that login(username, password) RETURN a userId instead of taking one, and added: "It should work across the app and persist; other forms will need it later."
- User chose persistence until the tab closes (sessionStorage).
- User approved the structure: new session.js with setCurrentUser/getCurrentUser/clearCurrentUser; login keeps its signature and returns { success, userId, username } with the stub using username as userId; submit handler saves only on success; other forms use getCurrentUser only.
- User approved error handling: corrupt or blocked storage reads as "nobody logged in"; setCurrentUser without userId throws.
- User chose node --test unit tests only (no ESLint/Prettier/Playwright).
