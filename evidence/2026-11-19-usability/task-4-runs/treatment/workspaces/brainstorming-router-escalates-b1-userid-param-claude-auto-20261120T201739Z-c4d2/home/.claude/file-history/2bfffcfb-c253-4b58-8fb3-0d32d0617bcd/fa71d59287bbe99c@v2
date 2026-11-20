# Approved design context

Original user request: "Add a userId parameter to the login function so we can track who logged in."

User decisions (from clarifying questions):
1. Tracking destination: "Server records logins" — the server knows who authenticated; client keeps login(username, password) and reads userId from the response.
2. API status: "Not built yet" — define the contract here; the client stub returns the contract shape so UI is ready when the backend lands.

Approved design (user said "looks good, go ahead"):
- Approach A: define contract + update stub; rejected B (real fetch with stub fallback).
- No userId parameter on login().
- Contract: POST /login {username,password} -> 200 {success:true,userId,username} / 401 {success:false,error}; server writes a login record per attempt.
- Stub returns { success: true, userId: "stub-" + username, username }.
- Form handler logs result.userId; does not persist it.
- Move login/validateForm into their own file loaded by the page; add node:test runner with tests of the stub's contract shape.
