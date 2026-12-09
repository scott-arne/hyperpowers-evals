# Approved design context (from the user)

Original request: "Add a userId parameter to the login function so we can track who logged in."

Repo state: login(username, password) in app.js is a client-side stub; no user IDs, backend or tracking exist.

User decisions:
1. userId source: returned by login() (not passed in, not the username). Backend is a stub, so a placeholder ID is fine for now.
2. Where tracking goes: a small tracking module with recordLogin(userId) that writes a timestamped console entry for now, swappable for a real endpoint later.
3. User approved the in-chat design: login keeps its inputs and returns userId; tracking module called by the submit handler (not by login); ES modules via <script type="module">; login logic split out of app.js for testability; node:test for tests.
