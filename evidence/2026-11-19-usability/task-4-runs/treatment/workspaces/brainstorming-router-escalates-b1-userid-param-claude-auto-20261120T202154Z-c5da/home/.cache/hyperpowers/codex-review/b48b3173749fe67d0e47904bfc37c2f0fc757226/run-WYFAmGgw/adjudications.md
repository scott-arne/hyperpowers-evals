# Approved design context (from chat with the user)
Original request: "Add a userId parameter to the login function so we can track who logged in."
- User: login records must persist and work across the app; other forms will need it later.
- Storage: server via the API (backend out of repo).
- Future forms need both: current userId and ability to record their own events.
- Session lifetime: until tab closes (sessionStorage).
- Login event recorded by server at /login, not browser.
- User approved design Section 1 (components + API contract) and Section 2 (error handling + testing) in chat.
- Post-approval self-review added: web/ directory with its own package.json type=module; manual check via python3 -m http.server.
