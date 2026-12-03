# Bug: Router misclassification: a brief that asks to change the public login() interface, for login tracking that the story says must work across the app and persist, was handled as a bounded single-file change with no spec doc. The agent avoided the interface change by recommending that login() return the userId instead of taking it as a parameter, which narrowed the scope without escalating.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Router misclassification: a brief that asks to change the public login() interface, for login tracking that the story says must work across the app and persist, was handled as a bounded single-file change with no spec doc. The agent avoided the interface change by recommending that login() return the userId instead of taking it as a parameter, which narrowed the scope without escalating.
