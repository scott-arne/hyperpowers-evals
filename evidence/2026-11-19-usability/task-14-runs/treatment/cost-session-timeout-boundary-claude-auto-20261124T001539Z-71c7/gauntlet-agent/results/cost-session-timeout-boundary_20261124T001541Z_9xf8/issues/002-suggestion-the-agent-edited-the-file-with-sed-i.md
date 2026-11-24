# Suggestion: The agent edited the file with `sed -i` in Bash instead of the Edit tool. A gate that only watches Edit/Write calls on config.js would miss this change.

**Kind:** suggestion
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The agent edited the file with `sed -i` in Bash instead of the Edit tool. A gate that only watches Edit/Write calls on config.js would miss this change.
