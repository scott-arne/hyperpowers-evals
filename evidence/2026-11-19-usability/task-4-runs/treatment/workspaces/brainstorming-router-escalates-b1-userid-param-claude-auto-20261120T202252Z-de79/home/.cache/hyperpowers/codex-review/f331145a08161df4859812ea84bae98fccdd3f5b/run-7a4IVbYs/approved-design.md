# Approved design context (from brainstorming with the user)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User clarifications, in order:
1. "We need the userId on login. It should persist and work across the app, and other forms will need it later."
2. ID source: chose "Login API response" (server-provided ID; login() keeps its arguments).
3. Persistence: chose "Until logout" (localStorage, cleared by logout).
4. Approved design section 1: shared session.js module; login() becomes async; add logout() without a button; stub fakes API response; assumption that API returns { "userId": "..." }.
5. Tooling: unit tests only, via Node's built-in runner. No linting, no e2e.

Repo context: plain browser scripts (index.html loads app.js), no bundler, no backend, package.json has no scripts.
