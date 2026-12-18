# Suggestion: Claude made its edits with python3 string-replace scripts run through Bash, not the Edit tool. That left an api/__pycache__/parse.cpython-315.pyc file in the change summary ('+1 file changed'). It also means the changes don't show up as Edit/Write tool calls in the log.

**Kind:** suggestion
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

Claude made its edits with python3 string-replace scripts run through Bash, not the Edit tool. That left an api/__pycache__/parse.cpython-315.pyc file in the change summary ('+1 file changed'). It also means the changes don't show up as Edit/Write tool calls in the log.
