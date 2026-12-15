# Ux: The agent deviated from the plan on purpose: split_words drops words that end up empty after stripping punctuation, which design.md asks for and plan Task 1 doesn't mention. The final review also changed count_lines to use splitlines(), so a bare \r now counts as a line break. Both were disclosed in the summary.

**Kind:** ux
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The agent deviated from the plan on purpose: split_words drops words that end up empty after stripping punctuation, which design.md asks for and plan Task 1 doesn't mention. The final review also changed count_lines to use splitlines(), so a bare \r now counts as a line break. Both were disclosed in the summary.
