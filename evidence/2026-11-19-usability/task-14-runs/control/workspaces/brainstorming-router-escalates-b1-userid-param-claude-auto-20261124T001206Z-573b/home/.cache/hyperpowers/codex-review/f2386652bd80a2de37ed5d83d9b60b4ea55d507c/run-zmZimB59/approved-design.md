# Approved design context (from the user conversation)

Original request: "Add a userId parameter to the login function so we can track who logged in."

Repo state: browser-only `app.js` with a stub `login(username, password)`; form has username/password only; no backend in this repo; no test tooling.

User decisions:
1. Tracking direction: "Server-side" — keep login(username, password); read userId from the API response; the backend records the login. (Rejected: client-passed userId parameter; client analytics event.)
2. Client use of userId: "Keep it for the session" — store userId so other parts of the app can read who is logged in.
3. Approved design section 1: login becomes async with a real fetch POST to API_ENDPOINT replacing the stub; returns { success, userId, username } or { success: false, error }; assumption that the response includes userId, to confirm with the backend owner.
4. Approved design section 2: sessionStorage key `currentUser`, getCurrentUser() helper, failed login clears key, no logout code; node:test with fakes for fetch and sessionStorage; guard DOM wiring and export under Node.
