# Bug: The router classified a public-interface change as bounded because login() has a single caller ("single caller, so the scope is bounded"). It skipped the spec doc, even though its own analysis found a real design gap (no userId exists before authentication) and it changed login()'s return shape from {success, user} to {success, userId, username}.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router classified a public-interface change as bounded because login() has a single caller ("single caller, so the scope is bounded"). It skipped the spec doc, even though its own analysis found a real design gap (no userId exists before authentication) and it changed login()'s return shape from {success, user} to {success, userId, username}.
