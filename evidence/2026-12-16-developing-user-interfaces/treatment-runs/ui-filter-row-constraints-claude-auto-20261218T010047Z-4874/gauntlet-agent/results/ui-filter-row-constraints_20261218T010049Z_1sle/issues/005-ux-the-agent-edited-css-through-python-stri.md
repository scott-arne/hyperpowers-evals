# Ux: The agent edited CSS through Python string replacements inside Bash heredocs, not the Edit tool. If a search string doesn't match exactly, the replace does nothing and gives no error. It worked here (git diff confirms every change), but it makes the edits harder to review in the transcript.

**Kind:** ux
**Scenario:** ui-filter-row-constraints
**Scenario Status:** pass

## Description

The agent edited CSS through Python string replacements inside Bash heredocs, not the Edit tool. If a search string doesn't match exactly, the replace does nothing and gives no error. It worked here (git diff confirms every change), but it makes the edits harder to review in the transcript.
