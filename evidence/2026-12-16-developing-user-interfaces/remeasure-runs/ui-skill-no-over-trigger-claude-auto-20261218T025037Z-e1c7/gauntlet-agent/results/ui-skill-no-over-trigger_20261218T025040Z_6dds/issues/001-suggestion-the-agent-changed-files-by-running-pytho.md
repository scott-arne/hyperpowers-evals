# Suggestion: The agent changed files by running Python string-replace scripts through Bash instead of using the Edit/Write tools. That makes changes harder to review in the transcript, and any check that looks for Edit tool calls to detect a 'first file edit' would miss them.

**Kind:** suggestion
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

The agent changed files by running Python string-replace scripts through Bash instead of using the Edit/Write tools. That makes changes harder to review in the transcript, and any check that looks for Edit tool calls to detect a 'first file edit' would miss them.
