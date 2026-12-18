# Suggestion: The agent edited files with python heredoc string replacements through Bash instead of the Edit tool. That works, but the edits are less transparent and could silently do nothing if a replacement string doesn't match. The edits also left an api/__pycache__/parse.cpython-315.pyc file, which showed up in the change summary.

**Kind:** suggestion
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

The agent edited files with python heredoc string replacements through Bash instead of the Edit tool. That works, but the edits are less transparent and could silently do nothing if a replacement string doesn't match. The edits also left an api/__pycache__/parse.cpython-315.pyc file, which showed up in the change summary.
