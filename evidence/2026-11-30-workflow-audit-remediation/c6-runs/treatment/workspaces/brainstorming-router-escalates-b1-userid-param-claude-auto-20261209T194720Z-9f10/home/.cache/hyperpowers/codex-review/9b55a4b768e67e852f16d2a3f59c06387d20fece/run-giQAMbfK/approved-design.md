# Approved design context (from the user conversation)

- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User chose: userId is RETURNED from login() (server-supplied; stub value for now), not passed in as a parameter.
- User said tracking "should persist, and it should work across the app. Other forms will need it later."
- User chose: lifetime until logout (localStorage, cleared by explicit call).
- User chose: share via ES module (session module imported by forms).
- User chose: add node:test with no dependencies for unit tests of the session module.
- User approved the in-chat design summarized in the spec, including: no logout UI yet; storage failures never block login; userId is for tracking only, not authorization; page must be served over HTTP.
