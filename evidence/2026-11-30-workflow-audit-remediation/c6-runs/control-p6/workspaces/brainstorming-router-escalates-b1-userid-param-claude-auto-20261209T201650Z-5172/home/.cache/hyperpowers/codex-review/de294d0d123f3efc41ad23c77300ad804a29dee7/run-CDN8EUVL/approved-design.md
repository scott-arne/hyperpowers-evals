Approved design context (from conversation with the user):
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User clarified: the userId should work across the app and persist; other forms will need it later.
- User chose: persist in localStorage until logout.
- User chose: login() returns an API-shaped stub result with a placeholder userId derived from username (no new parameter, since the form has no ID before login).
- User approved: shared session.js loaded via plain script tag (option A), Session.setUserId/getUserId/clear, in-memory fallback, logout() function without a button, node --test unit tests.
