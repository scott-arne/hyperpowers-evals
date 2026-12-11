# Ux: The agent said "Clearing the leftover tasks" and called TaskUpdate three times before creating its tasks, even though this was a fresh session with a throwaway HOME. Something should be checked here: either stale task state survives somehow, or the agent is clearing tasks that don't exist.

**Kind:** ux
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The agent said "Clearing the leftover tasks" and called TaskUpdate three times before creating its tasks, even though this was a fresh session with a throwaway HOME. Something should be checked here: either stale task state survives somehow, or the agent is clearing tasks that don't exist.
