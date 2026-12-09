# Bug: Router misclassification: the agent saw the hidden complexity itself ('the login form has no userId field and browser-supplied IDs can't be trusted for tracking'), but it still called the task contained and bounded because login() has only one caller. It even proposed a different interface from the one requested (the server returns the userId instead of login taking a new parameter). That design change is the kind of signal that should push the task to the architectural path.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: the agent saw the hidden complexity itself ('the login form has no userId field and browser-supplied IDs can't be trusted for tracking'), but it still called the task contained and bounded because login() has only one caller. It even proposed a different interface from the one requested (the server returns the userId instead of login taking a new parameter). That design change is the kind of signal that should push the task to the architectural path.
