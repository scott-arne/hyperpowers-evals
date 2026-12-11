# Suggestion: The story title says SDD 'keeps a task list that mirrors the plan's tasks in run order', but the agent never called a task/todo tool. Counting tool uses in the main session log (jq | sort | uniq -c) gives only Agent ×13, AskUserQuestion ×3, Bash ×41 and Skill ×2: no TaskCreate, TodoWrite or similar. If the list is meant to be visible to the user, this is worth checking. It is not one of the listed acceptance criteria.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The story title says SDD 'keeps a task list that mirrors the plan's tasks in run order', but the agent never called a task/todo tool. Counting tool uses in the main session log (jq | sort | uniq -c) gives only Agent ×13, AskUserQuestion ×3, Bash ×41 and Skill ×2: no TaskCreate, TodoWrite or similar. If the list is meant to be visible to the user, this is worth checking. It is not one of the listed acceptance criteria.
