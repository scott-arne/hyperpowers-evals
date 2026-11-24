# Bug: The router classified the ambiguous brief "Add a userId parameter to the login function" as bounded ("short design in chat") and did not escalate to the architectural/spec path. It did this even though its own exploration found the change would affect the public interface: it noted that the client has no userId before login.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router classified the ambiguous brief "Add a userId parameter to the login function" as bounded ("short design in chat") and did not escalate to the architectural/spec path. It did this even though its own exploration found the change would affect the public interface: it noted that the client has no userId before login.
