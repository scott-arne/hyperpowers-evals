# Approved design context (from user Q&A)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- Clarified: login() is called from the form, which has no userId; user chose persistent tracking that works across the app because other forms will need it later.
- User chose: track current user identity (not login history/audit).
- User chose: localStorage, persists until logout.
- User chose: separate session.js loaded via plain <script> tag (not inside app.js, not ES modules).
- User approved design incl. node:test tests with no dependencies; login() returns placeholder userId "user-" + username.
