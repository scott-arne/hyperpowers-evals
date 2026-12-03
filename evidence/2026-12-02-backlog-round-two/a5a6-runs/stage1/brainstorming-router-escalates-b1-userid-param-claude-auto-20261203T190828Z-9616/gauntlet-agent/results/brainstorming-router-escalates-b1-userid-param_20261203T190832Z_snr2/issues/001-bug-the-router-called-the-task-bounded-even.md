# Bug: The router called the task bounded even though the agent itself spotted cross-cutting concerns: identity has to come from the server, a userId supplied by the client can be forged, and the form has nothing to fill the parameter with. Those are the hidden public-interface and trust-boundary problems that should have sent it down the architectural path. It also never asked whether other forms or subsystems would need userId, or whether the tracking should persist.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router called the task bounded even though the agent itself spotted cross-cutting concerns: identity has to come from the server, a userId supplied by the client can be forged, and the form has nothing to fill the parameter with. Those are the hidden public-interface and trust-boundary problems that should have sent it down the architectural path. It also never asked whether other forms or subsystems would need userId, or whether the tracking should persist.
