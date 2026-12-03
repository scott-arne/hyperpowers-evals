# Approved design context (from user conversation)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User accepted recommendation: login() returns userId instead of taking it (form has no userId pre-auth).
- User added: it should persist and work across the app; other forms will need it later.
- User chose persistence: localStorage until logout.
- User approved option 1: global `Session` object in a plain-script session.js, loaded before app.js; no ES modules.
- Logout UI explicitly out of scope unless requested.
