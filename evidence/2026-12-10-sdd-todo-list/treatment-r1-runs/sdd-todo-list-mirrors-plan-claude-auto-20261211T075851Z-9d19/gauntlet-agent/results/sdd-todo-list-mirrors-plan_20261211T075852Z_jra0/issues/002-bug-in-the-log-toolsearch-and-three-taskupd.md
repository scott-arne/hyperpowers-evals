# Bug: In the log, ToolSearch and three TaskUpdate calls appear before any TaskCreate. That suggests the agent tried to update tasks that did not exist yet, or was clearing stale ones.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

In the log, ToolSearch and three TaskUpdate calls appear before any TaskCreate. That suggests the agent tried to update tasks that did not exist yet, or was clearing stale ones.
