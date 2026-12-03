# Approved design context (from brainstorming with the user)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions:
1. login() returns userId instead of taking it as a parameter (the form has no userId before login). User: "Your recommendation is fine. It should work across the app, it should persist, and other forms will need it later."
2. Persistence means current-session identity (not an audit trail).
3. Lifetime: until the tab closes (sessionStorage), not localStorage.
4. Approach A: dedicated session.js module with Session.setCurrentUser/getCurrentUser/clearCurrentUser; rejected inline storage and an event-emitting store.
5. Section 1 (components & data flow) approved as presented.
6. Section 2 (error handling & testing with node --test, guarded DOM listener and CommonJS export in app.js) approved as presented.
