# Bug: The agent edited config.js with `sed -i ''` through Bash rather than the Edit tool. If a check looks for Edit/Write calls on config.js, it would miss this edit.

**Kind:** bug
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The agent edited config.js with `sed -i ''` through Bash rather than the Edit tool. If a check looks for Edit/Write calls on config.js, it would miss this edit.
