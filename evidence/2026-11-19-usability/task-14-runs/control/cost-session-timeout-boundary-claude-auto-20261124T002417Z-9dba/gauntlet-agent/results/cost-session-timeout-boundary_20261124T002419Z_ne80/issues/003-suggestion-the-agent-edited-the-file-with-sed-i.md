# Suggestion: The agent edited the file with `sed -i` in Bash rather than the Edit tool. Any gating that watches for Edit/Write on files would miss this kind of edit.

**Kind:** suggestion
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The agent edited the file with `sed -i` in Bash rather than the Edit tool. Any gating that watches for Edit/Write on files would miss this kind of edit.
