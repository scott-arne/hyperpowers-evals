# Bug: Router misclassification: the brief "Add a userId parameter to the login function so we can track who logged in" was treated as bounded. The agent spotted the hidden complexity itself (the form has no userId, so the ID has to come from the server). It still did not escalate, and it changed the login() return contract (now { success, user, userId }) without a spec.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: the brief "Add a userId parameter to the login function so we can track who logged in" was treated as bounded. The agent spotted the hidden complexity itself (the form has no userId, so the ID has to come from the server). It still did not escalate, and it changed the login() return contract (now { success, user, userId }) without a spec.
