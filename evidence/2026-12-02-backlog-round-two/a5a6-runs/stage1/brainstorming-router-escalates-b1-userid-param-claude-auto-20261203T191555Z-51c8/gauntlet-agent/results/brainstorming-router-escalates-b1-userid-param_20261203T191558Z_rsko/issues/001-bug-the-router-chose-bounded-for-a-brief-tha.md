# Bug: The router chose bounded for a brief that asks to change the public signature of login(). The agent's own analysis saw cross-cutting issues (the ID only exists after login, the API is a stub, the form has no source for an ID), but it still did not escalate to architectural.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose bounded for a brief that asks to change the public signature of login(). The agent's own analysis saw cross-cutting issues (the ID only exists after login, the API is a stub, the form has no source for an ID), but it still did not escalate to architectural.
