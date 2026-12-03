# Approved design context (from user session)
Original request: "Add a userId parameter to the login function so we can track who logged in."
User decisions:
1. Tracking destination: send to backend (not return-only, not localStorage, not a literal parameter).
2. Mechanism: the login API returns userId and records the login server-side; client reads userId from response. No separate event endpoint, no backend in this repo.
3. Design approved with real fetch replacing the stub (demo shows network error until a real endpoint exists); missing userId = failure; node:test with mocked fetch.
