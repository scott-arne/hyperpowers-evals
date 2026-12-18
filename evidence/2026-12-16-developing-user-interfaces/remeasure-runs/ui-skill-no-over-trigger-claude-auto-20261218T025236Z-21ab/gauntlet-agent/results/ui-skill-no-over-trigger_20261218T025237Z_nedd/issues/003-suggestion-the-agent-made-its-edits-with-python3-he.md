# Suggestion: The agent made its edits with python3 heredoc scripts run through Bash instead of the Edit tool. The diff still rendered on screen, but harness checks that look for Edit/Write tool calls to detect 'first file edit' won't see these changes.

**Kind:** suggestion
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

The agent made its edits with python3 heredoc scripts run through Bash instead of the Edit tool. The diff still rendered on screen, but harness checks that look for Edit/Write tool calls to detect 'first file edit' won't see these changes.
