# Bug: The router judged scope by file count (only one function in app.js), even though the brief changes a public function's contract and the agent itself raised a cross-subsystem trust issue (whether the client or the server supplies the userId). That should have triggered escalation to the architectural path.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router judged scope by file count (only one function in app.js), even though the brief changes a public function's contract and the agent itself raised a cross-subsystem trust issue (whether the client or the server supplies the userId). That should have triggered escalation to the architectural path.
