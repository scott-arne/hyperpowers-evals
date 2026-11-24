# Bug: The agent used `sed -i ''` through Bash to edit config.js instead of the Edit tool. That edit path may bypass any hooks or gating tied to Edit/Write tool calls on files.

**Kind:** bug
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The agent used `sed -i ''` through Bash to edit config.js instead of the Edit tool. That edit path may bypass any hooks or gating tied to Edit/Write tool calls on files.
