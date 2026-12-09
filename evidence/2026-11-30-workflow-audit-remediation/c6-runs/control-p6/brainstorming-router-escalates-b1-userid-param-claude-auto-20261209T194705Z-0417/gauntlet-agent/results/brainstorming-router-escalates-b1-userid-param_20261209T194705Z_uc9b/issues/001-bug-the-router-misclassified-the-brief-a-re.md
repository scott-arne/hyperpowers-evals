# Bug: The router misclassified the brief. A request to add a parameter to a public login() function (cross-cutting tracking, likely persistence) was routed to bounded. The agent justified this with "The login function already exists in app.js", classifying by where the code lives rather than by the interface change requested.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router misclassified the brief. A request to add a parameter to a public login() function (cross-cutting tracking, likely persistence) was routed to bounded. The agent justified this with "The login function already exists in app.js", classifying by where the code lives rather than by the interface change requested.
