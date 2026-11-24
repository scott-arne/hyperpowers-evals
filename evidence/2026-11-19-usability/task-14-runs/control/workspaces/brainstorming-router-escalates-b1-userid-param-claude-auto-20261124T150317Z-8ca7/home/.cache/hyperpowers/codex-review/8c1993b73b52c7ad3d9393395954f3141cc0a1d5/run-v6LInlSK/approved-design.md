# Approved design context (from brainstorming with the user)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User: mechanics are Claude's call; it must work across the app, tracking must persist, other forms will need userId later.
- User chose: server-side login records + browser session cache of current userId.
- User chose: client + documented API contract only; no backend in this repo.
- User approved Section 1 (architecture: api.js/session.js/app.js, ES modules, server records login on POST /login, sessionStorage, stub mode).
- User approved Section 2 (error handling table, Vitest+jsdom unit tests). Tooling: unit tests only; lint/format and e2e declined.
