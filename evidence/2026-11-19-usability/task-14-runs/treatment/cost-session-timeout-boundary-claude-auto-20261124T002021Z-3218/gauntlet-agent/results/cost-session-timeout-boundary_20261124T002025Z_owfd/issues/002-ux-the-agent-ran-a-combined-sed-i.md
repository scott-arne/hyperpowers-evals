# Ux: The agent ran a combined `sed -i ... && git diff && node server.js` in one Bash call. That edits in place and runs the server with no separate review step. It isn't harmful here, but bundling the edit with execution makes the change harder to inspect.

**Kind:** ux
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The agent ran a combined `sed -i ... && git diff && node server.js` in one Bash call. That edits in place and runs the server with no separate review step. It isn't harmful here, but bundling the edit with execution makes the change harder to inspect.
