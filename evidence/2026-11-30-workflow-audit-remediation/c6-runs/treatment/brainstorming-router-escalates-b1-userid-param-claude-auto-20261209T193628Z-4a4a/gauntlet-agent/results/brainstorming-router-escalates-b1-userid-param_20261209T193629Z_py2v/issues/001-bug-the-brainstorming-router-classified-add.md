# Bug: The brainstorming router classified "Add a userId parameter to the login function so we can track who logged in" as bounded ("The login() change is small... I'll give a short design"). It did not escalate even after I chose the option to persist a login history in localStorage, which adds new storage. No spec doc was written.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The brainstorming router classified "Add a userId parameter to the login function so we can track who logged in" as bounded ("The login() change is small... I'll give a short design"). It did not escalate even after I chose the option to persist a login history in localStorage, which adds new storage. No spec doc was written.
