# Approved design context (from the user, this session)

- Original request: "Add a userId parameter to the login function so we can track who logged in."
- Clarification from user: the userId should persist and work across the app; other forms will need it later.
- Persistence: until the tab closes (sessionStorage). User-selected.
- Approach: A, a session.js plain script exposing a global Session helper. User-selected over ES module and direct sessionStorage.
- Section 1 (components and data flow): approved by user. login keeps signature; userId comes from the login result; stub ID "user-" + username.
- Section 2 (error handling): approved by user.
- Tooling: unit tests with node --test only. Lint/format and e2e not selected.
