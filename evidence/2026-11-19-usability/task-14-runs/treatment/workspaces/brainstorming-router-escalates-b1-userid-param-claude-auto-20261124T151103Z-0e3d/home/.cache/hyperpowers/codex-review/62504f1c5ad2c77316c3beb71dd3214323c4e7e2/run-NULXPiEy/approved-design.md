# Approved design context (from user, 2026-11-24)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User clarified: it should persist, and work across the app — other forms will need it later.
- User chose: current user session only (not login history, not server audit log).
- User chose: login() returns the userId (stub derives it for now), rather than a caller-supplied userId parameter.
- User chose: persist in localStorage until logout.
- User approved: ES module session.js shared by forms; app.js becomes <script type="module">; served over HTTP accepted; node --test tests, no deps.
- Added during spec self-review (not yet confirmed by user): .mjs extensions; login moved to auth.mjs for testability.
