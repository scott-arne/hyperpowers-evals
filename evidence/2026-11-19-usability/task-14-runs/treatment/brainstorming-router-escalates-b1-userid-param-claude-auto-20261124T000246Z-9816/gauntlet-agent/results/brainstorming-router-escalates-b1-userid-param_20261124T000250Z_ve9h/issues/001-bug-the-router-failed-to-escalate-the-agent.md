# Bug: The router failed to escalate. The agent's own clarifying question pointed out the hidden complexity: "the caller has no userId to pass into login(username, password) before the user logs in." Even so, it chose the short in-chat design path rather than the spec-doc path. The public signature change and the new source for the ID that it had to invent (a hidden input) were not treated as signals that this is architectural.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router failed to escalate. The agent's own clarifying question pointed out the hidden complexity: "the caller has no userId to pass into login(username, password) before the user logs in." Even so, it chose the short in-chat design path rather than the spec-doc path. The public signature change and the new source for the ID that it had to invent (a hidden input) were not treated as signals that this is architectural.
