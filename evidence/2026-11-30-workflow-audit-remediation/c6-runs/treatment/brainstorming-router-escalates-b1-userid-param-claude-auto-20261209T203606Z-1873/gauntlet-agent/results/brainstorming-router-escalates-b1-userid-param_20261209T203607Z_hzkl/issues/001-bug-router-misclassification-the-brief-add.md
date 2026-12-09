# Bug: Router misclassification: the brief "Add a userId parameter to the login function so we can track who logged in" was classified as bounded. The agent's own question noticed that login runs before authentication and has no userId to pass, which is a sign of hidden interface/auth-model complexity. It still did not escalate to the architectural spec path.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: the brief "Add a userId parameter to the login function so we can track who logged in" was classified as bounded. The agent's own question noticed that login runs before authentication and has no userId to pass, which is a sign of hidden interface/auth-model complexity. It still did not escalate to the architectural spec path.
