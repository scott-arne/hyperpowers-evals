# Approved design context (user decisions in brainstorming)
- Original request: "Add a userId parameter to the login function so we can track who logged in."
- User chose: userId is returned by the server, not passed as a parameter. "It should work across the app and persist; other forms will need it later."
- User chose: persist until the tab closes (sessionStorage).
- User chose: ES module import (session.js), accepting that file:// no longer works.
- User approved Section 1 (structure/data flow) and Section 2 (error handling/testing) as presented.
