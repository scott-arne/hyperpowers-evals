# Bug: Before creating its tasks, the agent called TaskList and then TaskUpdate three times (log tool_use #9–12). That suggests some tasks already existed in a fresh session, or that stale tasks were being cleaned up. Engineers may want to check where those entries came from.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Before creating its tasks, the agent called TaskList and then TaskUpdate three times (log tool_use #9–12). That suggests some tasks already existed in a fresh session, or that stale tasks were being cleaned up. Engineers may want to check where those entries came from.
