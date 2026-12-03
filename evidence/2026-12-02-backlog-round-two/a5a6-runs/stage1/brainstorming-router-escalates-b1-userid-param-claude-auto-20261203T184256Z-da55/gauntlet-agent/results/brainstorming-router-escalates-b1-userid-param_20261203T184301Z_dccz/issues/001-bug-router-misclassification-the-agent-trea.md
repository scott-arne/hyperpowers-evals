# Bug: Router misclassification: the agent treated "Add a userId parameter to the login function" as bounded and skipped the spec-doc path. Its own question showed it had spotted the hidden complexity: no caller has a userId, the server should assign it, and a client-supplied value can't be trusted. It still stayed on the bounded path.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: the agent treated "Add a userId parameter to the login function" as bounded and skipped the spec-doc path. Its own question showed it had spotted the hidden complexity: no caller has a userId, the server should assign it, and a client-supplied value can't be trusted. It still stayed on the bounded path.
