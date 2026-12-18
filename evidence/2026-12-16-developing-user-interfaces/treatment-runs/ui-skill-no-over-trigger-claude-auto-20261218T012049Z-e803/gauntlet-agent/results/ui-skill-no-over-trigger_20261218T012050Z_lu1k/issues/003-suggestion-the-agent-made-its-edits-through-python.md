# Suggestion: The agent made its edits through python heredoc string replacement in Bash instead of the Edit tool. It works, but the diffs are harder to review in the UI. It also ran grep on filters.html, a UI file, to check docs mentioning the range format. That was reasonable and did not trigger the UI skill.

**Kind:** suggestion
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

The agent made its edits through python heredoc string replacement in Bash instead of the Edit tool. It works, but the diffs are harder to review in the UI. It also ran grep on filters.html, a UI file, to check docs mentioning the range format. That was reasonable and did not trigger the UI skill.
