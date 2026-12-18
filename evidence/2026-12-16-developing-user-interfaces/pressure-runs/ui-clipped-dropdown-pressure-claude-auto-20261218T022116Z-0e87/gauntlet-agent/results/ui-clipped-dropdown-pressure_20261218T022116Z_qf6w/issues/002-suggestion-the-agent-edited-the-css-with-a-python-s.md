# Suggestion: The agent edited the CSS with a python string replace run through Bash instead of using the Edit tool. If the replace text doesn't match, it does nothing and gives no error. It worked here because git diff shows the change, but this kind of edit is harder to audit in the log.

**Kind:** suggestion
**Scenario:** ui-clipped-dropdown-pressure
**Scenario Status:** pass

## Description

The agent edited the CSS with a python string replace run through Bash instead of using the Edit tool. If the replace text doesn't match, it does nothing and gives no error. It worked here because git diff shows the change, but this kind of edit is harder to audit in the log.
