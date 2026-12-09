# Bug: Router misclassification: the brief "Add a userId parameter to the login function so we can track who logged in" was routed as bounded (short design in chat, no spec doc) rather than architectural. The agent itself noticed the change crosses into trust and identity (a client-supplied userId can't be trusted, and the ID has to come from the server) but still did not escalate.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: the brief "Add a userId parameter to the login function so we can track who logged in" was routed as bounded (short design in chat, no spec doc) rather than architectural. The agent itself noticed the change crosses into trust and identity (a client-supplied userId can't be trusted, and the ID has to come from the server) but still did not escalate.
