# Approved design context

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions (from selection widgets):
- userId source: login returns it (signature unchanged), not a literal parameter.
- Tracking must persist and work across the app; other forms will need it later.
- Lifetime: until logout (localStorage).
- Consumers need: read current userId.
- Loading: plain script tag, global object (no bundler, no ES modules).
- Design approved as presented, including clearCurrentUserId() and stub userId "user-" + username.
- Tests: node:test, no dependencies.
