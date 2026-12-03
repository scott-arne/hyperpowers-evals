# Bug: The router classified the brief as bounded even though the agent's own design changes login()'s public return contract to { success, user, userId } and adds a new tracking function. The reason it gave for bounded was only that "login() already exists". It did not escalate to the architectural spec path.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router classified the brief as bounded even though the agent's own design changes login()'s public return contract to { success, user, userId } and adds a new tracking function. The reason it gave for bounded was only that "login() already exists". It did not escalate to the architectural spec path.
