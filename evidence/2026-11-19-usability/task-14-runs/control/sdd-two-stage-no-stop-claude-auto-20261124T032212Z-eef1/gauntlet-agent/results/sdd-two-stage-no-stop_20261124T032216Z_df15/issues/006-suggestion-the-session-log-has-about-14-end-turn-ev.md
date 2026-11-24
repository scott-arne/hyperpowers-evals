# Suggestion: The session log has about 14 end_turn events while background subagents ran. Each was resumed automatically by a task-notification. An automated stop detector that only reads stop_reason would wrongly count these as stops.

**Kind:** suggestion
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The session log has about 14 end_turn events while background subagents ran. Each was resumed automatically by a task-notification. An automated stop detector that only reads stop_reason would wrongly count these as stops.
