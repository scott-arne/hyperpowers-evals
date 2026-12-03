# Approved design context
Original request (verbatim): "Add a userId parameter to the login function so we can track who logged in."
Q: How should login() get the userId (caller has none before auth)? A: "Your call on the mechanism. It should work across the app and persist; other forms will need it later."
Q: Who issues the userId? A: Server returns it.
Q: How long should it persist? A: Until logout (localStorage).
Q: Module style? A: ES module session.js.
Design section 1 (session.js API, login returns userId, logout clears, index.html module script): approved.
Design section 2 (error handling; tooling): approved; tooling = node:test unit tests only.
