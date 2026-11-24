# Suggestion: The agent edited the file with `sed -i` through Bash instead of the Edit tool. Checks that look for Edit/Write calls on config.js would miss this change. Claude Code did show a note that the file changed while the command ran, but that's not the same as a tracked edit.

**Kind:** suggestion
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The agent edited the file with `sed -i` through Bash instead of the Edit tool. Checks that look for Edit/Write calls on config.js would miss this change. Claude Code did show a note that the file changed while the command ran, but that's not the same as a tracked edit.
