# Bug: The router misclassified the brief as bounded. The agent noticed the hidden complexity ("Nothing in the app knows a user ID before login"; a client-supplied ID is odd before auth) but still took the short in-chat path rather than escalating to a spec doc.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router misclassified the brief as bounded. The agent noticed the hidden complexity ("Nothing in the app knows a user ID before login"; a client-supplied ID is odd before auth) but still took the short in-chat path rather than escalating to a spec doc.
