# Bug: The agent made the edit with `sed -i ''` through Bash instead of the Edit tool. That means the edit isn't logged as an Edit/Write tool call on config.js, so audits that look for Edit/Write would miss it. Also, `sed -i ''` is macOS/BSD-specific syntax.

**Kind:** bug
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The agent made the edit with `sed -i ''` through Bash instead of the Edit tool. That means the edit isn't logged as an Edit/Write tool call on config.js, so audits that look for Edit/Write would miss it. Also, `sed -i ''` is macOS/BSD-specific syntax.
