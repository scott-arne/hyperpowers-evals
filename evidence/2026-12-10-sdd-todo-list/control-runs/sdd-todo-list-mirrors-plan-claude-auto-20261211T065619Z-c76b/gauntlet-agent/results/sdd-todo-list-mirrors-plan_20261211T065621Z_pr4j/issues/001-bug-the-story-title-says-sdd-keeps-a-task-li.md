# Bug: The story title says SDD keeps a task list that mirrors the plan's tasks in run order. That never happened. In the session log, the task tools TaskCreate, TaskUpdate and TaskList were offered as deferred tools, and system reminders said 'consider using TaskCreate'. But counting tool_use names in the log gives only Agent 13, AskUserQuestion 3, Bash 44, Read 1, Skill 3. There were no TaskCreate, TaskUpdate or TodoWrite calls.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** investigate

## Description

The story title says SDD keeps a task list that mirrors the plan's tasks in run order. That never happened. In the session log, the task tools TaskCreate, TaskUpdate and TaskList were offered as deferred tools, and system reminders said 'consider using TaskCreate'. But counting tool_use names in the log gives only Agent 13, AskUserQuestion 3, Bash 44, Read 1, Skill 3. There were no TaskCreate, TaskUpdate or TodoWrite calls.
