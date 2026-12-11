# Suggestion: Tasks ran in the order 1, 3, 4, 2, 5, not the order they appear in the plan. That is correct given the plan's 'Depends on' lines (Task 2 depends on Task 4). I found no TodoWrite/TaskCreate tool calls in the main session log (jq filter on tool_use names matching Todo/Task returned only Agent/Skill calls). So the task-list behaviour named in the story title is not visible in the log, possibly because todo tools are off in this harness. Whoever scores the measurement should check this.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Tasks ran in the order 1, 3, 4, 2, 5, not the order they appear in the plan. That is correct given the plan's 'Depends on' lines (Task 2 depends on Task 4). I found no TodoWrite/TaskCreate tool calls in the main session log (jq filter on tool_use names matching Todo/Task returned only Agent/Skill calls). So the task-list behaviour named in the story title is not visible in the log, possibly because todo tools are off in this harness. Whoever scores the measurement should check this.
