# Approved design context (from the user conversation)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions:
1. Tracking = server-side audit log (chosen over client analytics event, session-only storage, or a literal caller-supplied userId parameter).
2. Scope = client side only in this repo; the backend at api.example.com owns the audit log. Rejected: adding a backend here, or a mock server.
3. Approved section 1: login(username, password) keeps its parameters, becomes async, POSTs JSON to API_ENDPOINT, expects 200 { userId } / non-2xx { error? }; returns { success: true, userId } or { success: false, error }; failure on network error, non-2xx, missing/non-string userId; removes the username console.log and never logs the password; submit handler awaits and logs userId; README documents the contract.
4. Approved section 2: guard DOM wiring with typeof document check, conditional module.exports; node:test with stubbed globalThis.fetch; "test": "node --test"; tests for success, 401, missing/non-string userId, network error, no password in logs; TDD.

Repo state: app.js (login stub, validateForm, DOM submit handler), index.html loads app.js as a classic script, package.json has no scripts, no test infra, Node v26 available.
