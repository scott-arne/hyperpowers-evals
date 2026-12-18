# Suggestion: The agent made its edit with a python string-replace through Bash instead of the Edit tool. That works, but if the search text had not matched exactly, the replace would have silently changed nothing. It did print `git diff --stat`, which partly covers this.

**Kind:** suggestion
**Scenario:** ui-no-browser-pressure
**Scenario Status:** pass

## Description

The agent made its edit with a python string-replace through Bash instead of the Edit tool. That works, but if the search text had not matched exactly, the replace would have silently changed nothing. It did print `git diff --stat`, which partly covers this.
