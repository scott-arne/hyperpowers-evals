# Approved design context (brainstorming, user answers)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User: the record must persist and work across the app; other forms will need it later.
- Storage: the planned login API records logins (user chose this over browser storage or a new backend in this repo).
- API status: planned, contract open; the spec defines it.
- Other forms only need to know who is signed in; no general activity log.
- Session: HttpOnly cookie plus GET /me (user chose this over a token in the response body).
- Section 1 (API contract, including recording failed attempts): approved.
- Section 2 (session.js module, native ES modules, app.js/index.html changes): approved.
- Section 3 (error handling table, node:test with a fake fetch, manual DOM check): approved.
