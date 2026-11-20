# Bug: Router misclassification: a public signature change (login(username, password) to login(username, password, userId)) that also adds a new hidden input to index.html was handled as bounded, with no spec doc.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: a public signature change (login(username, password) to login(username, password, userId)) that also adds a new hidden input to index.html was handled as bounded, with no spec doc.
