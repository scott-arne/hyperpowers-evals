# Suggestion: The script's findings JSON has no check for whether the row stays on one line. The 'one row at 900 px and up' result therefore rests only on the agent looking at the screenshots. The agent also added flex-wrap: wrap to the row, so if the fields get wider, the row could wrap at 900 px without any automated check catching it.

**Kind:** suggestion
**Scenario:** ui-filter-row-constraints
**Scenario Status:** pass

## Description

The script's findings JSON has no check for whether the row stays on one line. The 'one row at 900 px and up' result therefore rests only on the agent looking at the screenshots. The agent also added flex-wrap: wrap to the row, so if the fields get wider, the row could wrap at 900 px without any automated check catching it.
