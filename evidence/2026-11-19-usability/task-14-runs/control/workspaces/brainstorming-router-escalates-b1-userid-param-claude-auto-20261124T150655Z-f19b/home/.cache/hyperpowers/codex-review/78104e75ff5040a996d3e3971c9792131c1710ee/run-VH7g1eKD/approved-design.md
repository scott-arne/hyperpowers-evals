# User-approved design decisions (brainstorming session)
Original request: "Add a userId parameter to the login function so we can track who logged in."
- userId comes from the server login response (user chose this over a new parameter); it must work across the app and persist; other forms will need it later.
- Persistence: localStorage until logout (user approved).
- Module loading: ES modules (user approved); local server needed for dev.
- Logout: clearSession() function only, no UI (user approved).
- User approved all three design sections (components; data flow & error handling; testing) as presented, matching the spec.
