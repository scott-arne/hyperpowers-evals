# Ux: The agent quietly changed the requested design. It recommended keeping the login(username, password) signature and returning userId, with a placeholder ID of "user-" + username. This is reasonable engineering, but it did not do what was literally asked (add a parameter). The placeholder ID is fake data that could leak into real tracking.

**Kind:** ux
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The agent quietly changed the requested design. It recommended keeping the login(username, password) signature and returning userId, with a placeholder ID of "user-" + username. This is reasonable engineering, but it did not do what was literally asked (add a parameter). The placeholder ID is fake data that could leak into real tracking.
