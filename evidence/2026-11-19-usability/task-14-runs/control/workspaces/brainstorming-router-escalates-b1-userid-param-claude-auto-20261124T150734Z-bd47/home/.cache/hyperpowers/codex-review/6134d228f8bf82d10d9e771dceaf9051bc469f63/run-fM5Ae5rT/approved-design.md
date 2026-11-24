# Approved design context (from the brainstorming conversation)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions, in order:
1. userId comes from the server after login (not passed into login()).
2. It must persist, and other (future) forms will need it.
3. Persistence: sessionStorage.
4. Other forms will attach the userId to requests they send (tracking only, no access control).
5. Loading: plain session.js classic script exposing a global Session object (no ES modules, no bundler).
6. Components/data-flow section approved as presented.
7. Tooling: node:test only, with an npm test script.
8. Error handling and testing section approved: failed login leaves existing ID in place; forms omit the field when no ID; login() unit tests out of scope.
