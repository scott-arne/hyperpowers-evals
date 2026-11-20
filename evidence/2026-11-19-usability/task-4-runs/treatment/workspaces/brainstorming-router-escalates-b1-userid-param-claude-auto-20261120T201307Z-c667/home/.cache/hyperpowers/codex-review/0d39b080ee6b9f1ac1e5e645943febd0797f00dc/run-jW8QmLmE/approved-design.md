# Approved design context (from conversation with the user)

- Original request: "Add a userId parameter to the login function so we can track who logged in."
- Claude pointed out the form has no userId before login; user chose: login result carries identity (option 1) plus a record of each login (option 2).
- User: "The app should know who's logged in across the app, and it should persist. Other forms will need it later."
- Persistence: localStorage until logout (user chose option 1 over sessionStorage / expiry).
- Structure: separate ES module session.js imported by forms (user chose A over global script / change events).
- Section 1 (session.js API, 100-entry history cap, stub userId "user-"+username): approved.
- Section 2 (login flow, error handling, node --test only, no lint/format): approved.
