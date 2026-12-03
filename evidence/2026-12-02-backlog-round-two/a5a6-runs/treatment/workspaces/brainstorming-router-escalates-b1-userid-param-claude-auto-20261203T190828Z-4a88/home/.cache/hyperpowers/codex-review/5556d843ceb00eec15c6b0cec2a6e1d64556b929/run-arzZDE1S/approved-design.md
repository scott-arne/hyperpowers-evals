# Approved design context (from user dialogue)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User clarified: tracking should persist, and work across the app — other forms will need it later.
- User chose: browser storage (localStorage) for persistence; no backend in repo.
- User chose: a dedicated session.js module (setCurrentUser/getCurrentUser/clearCurrentUser) over inline localStorage or a literal userId parameter.
- User approved the in-chat design: login() keeps (username, password) and returns a stubbed userId; submit handler stores on success; index.html loads session.js first; tests via node --test.
