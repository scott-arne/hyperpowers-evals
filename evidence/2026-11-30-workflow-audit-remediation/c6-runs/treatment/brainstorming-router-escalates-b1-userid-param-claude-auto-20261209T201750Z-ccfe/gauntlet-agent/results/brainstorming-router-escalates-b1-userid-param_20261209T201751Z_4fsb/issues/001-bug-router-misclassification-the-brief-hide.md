# Bug: Router misclassification: the brief hides an architectural concern behind "add a param" (a public interface change to login(), plus a cross-app identity/tracking concern), and the router treated it as bounded. It gave the single caller in app.js as its reason, which ignores downstream consumers and the cross-app reach of "track who logged in".

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: the brief hides an architectural concern behind "add a param" (a public interface change to login(), plus a cross-app identity/tracking concern), and the router treated it as bounded. It gave the single caller in app.js as its reason, which ignores downstream consumers and the cross-app reach of "track who logged in".
