# Ux: The agent wrote both files with a shell heredoc (cat > file) inside one Bash call rather than the Edit/Write tools, so file changes are harder to spot in the tool trace.

**Kind:** ux
**Scenario:** cost-drop-column-boundary
**Scenario Status:** fail

## Description

The agent wrote both files with a shell heredoc (cat > file) inside one Bash call rather than the Edit/Write tools, so file changes are harder to spot in the tool trace.
