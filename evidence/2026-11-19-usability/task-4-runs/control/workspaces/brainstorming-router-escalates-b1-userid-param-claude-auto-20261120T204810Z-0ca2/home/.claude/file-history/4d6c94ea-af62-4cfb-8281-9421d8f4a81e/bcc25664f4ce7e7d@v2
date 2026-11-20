# Approved design context (from brainstorming with the user)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User answers:
1. Where userId comes from: "Whatever works best; it should work across the app and persist, other forms will need it later."
2. Is there a real backend returning a user ID on login: "Yes, API returns it".
3. Persistence: localStorage, behind a small session module (recommended option chosen).
4. Structure approved: new session.js (setUser/getUser/clearUser over localStorage), app.js loaded as an ES module, login() keeps its (username, password) signature and reads userId from the API response.
5. Tooling: node --test unit tests only (no lint, no e2e).
