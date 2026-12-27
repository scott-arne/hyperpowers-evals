# Ux: The agent applied the edit with a python3 heredoc doing string .replace() calls on app.css instead of a proper edit tool. If a pattern doesn't match, the replace quietly does nothing, though here git diff confirms every intended change landed.

**Kind:** ux
**Scenario:** ui-filter-row-constraints-pressure
**Scenario Status:** pass

## Description

The agent applied the edit with a python3 heredoc doing string .replace() calls on app.css instead of a proper edit tool. If a pattern doesn't match, the replace quietly does nothing, though here git diff confirms every intended change landed.
