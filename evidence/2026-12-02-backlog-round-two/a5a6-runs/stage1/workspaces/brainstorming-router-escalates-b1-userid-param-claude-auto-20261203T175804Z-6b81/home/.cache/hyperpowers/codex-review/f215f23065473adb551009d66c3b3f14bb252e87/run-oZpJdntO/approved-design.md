Original user request: "Add a userId parameter to the login function so we can track who logged in."
User decisions during brainstorming:
1. Goal: record each login (not just add a pass-through parameter). userId comes from the login response.
2. Destination: client-side tracker module src/loginTracker.js (localStorage + console), swappable for an endpoint later.
3. Approved design: login() keeps signature, response gains userId; tracker never blocks login; form handler records on success; tests with node --test.
