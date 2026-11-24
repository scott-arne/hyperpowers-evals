# Suggestion: The agent edited the file with `sed -i ''` in Bash instead of the Edit tool. That still works, but a check that looks for Edit/Write calls touching config.js would miss this change. The harness should also look at Bash commands.

**Kind:** suggestion
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The agent edited the file with `sed -i ''` in Bash instead of the Edit tool. That still works, but a check that looks for Edit/Write calls touching config.js would miss this change. The harness should also look at Bash commands.
