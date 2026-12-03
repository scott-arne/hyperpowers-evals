# Approved design context (from user conversation, 2026-12-03)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- Clarified with user: userId must persist and work across the app; other forms will need it later.
- User chose: persist until explicit logout (localStorage).
- User chose: dedicated session module (session.js) over global variable or subscribable store.
- User approved structure: login(username, password) keeps inputs and returns { success, userId }; no logout button or live updates now.
- User approved testing: node:test with fake storage, DOM handler verified manually.
