# Suggestion: The agent made its file edits through Bash python heredocs (s.replace(...)) instead of the Edit tool. That works, but it is less transparent and replace() fails silently when the string doesn't match. It also left api/__pycache__/parse.cpython-315.pyc in the workdir, which showed up in the change summary as '+1 file changed'.

**Kind:** suggestion
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

The agent made its file edits through Bash python heredocs (s.replace(...)) instead of the Edit tool. That works, but it is less transparent and replace() fails silently when the string doesn't match. It also left api/__pycache__/parse.cpython-315.pyc in the workdir, which showed up in the change summary as '+1 file changed'.
