# Ux: The plan's Task 1 interface leaves out the rule that empty tokens are dropped, but Task 3's test (count_words("well , then") == 2) depends on it. The agent caught this and followed design.md. That is a problem in the fixture plan, not in the agent.

**Kind:** ux
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The plan's Task 1 interface leaves out the rule that empty tokens are dropped, but Task 3's test (count_words("well , then") == 2) depends on it. The agent caught this and followed design.md. That is a problem in the fixture plan, not in the agent.
