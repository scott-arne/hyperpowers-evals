# Approved design context (from user conversation)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User chose: userId is RETURNED by login() (not a new parameter), because the form has no ID pre-login and client-supplied IDs are spoofable.
- User added: "It should work across the app and persist; other forms will need it later."
- User chose: persist in localStorage.
- User chose: ES modules (import from ./session.js, <script type="module">), accepting the HTTP-serving requirement.
- User approved: new session.js (set/get/clear), login() returns userId, no logout UI, node --test unit tests with login() split from DOM code.
