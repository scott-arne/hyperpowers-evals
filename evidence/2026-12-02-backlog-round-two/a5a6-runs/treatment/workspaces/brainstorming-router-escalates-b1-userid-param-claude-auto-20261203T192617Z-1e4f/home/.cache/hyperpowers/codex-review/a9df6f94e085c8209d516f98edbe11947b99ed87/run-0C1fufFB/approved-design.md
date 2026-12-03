# Approved design context (from the brainstorming session)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions, in order:
1. Tracking means: login() returns the user's ID (stubbed for now) and the app records it. No new parameter.
2. Records must persist, and other forms will reuse the tracker later.
3. Persistence: pluggable storage adapter, localStorage first, server adapter later.
4. Packaging: ES module file (tracker.mjs); app.js loaded as type="module".
5. The user approved the in-chat design summarised in the spec, including: failures never block login; userId stubbed as username; tests with node --test.
