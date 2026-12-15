# Suggestion: The run started with 3 tasks already in the task list, apparently a 'sdd-todo-seed' fixture. One of them read 'Write spec, self-review, Codex spec gate, user review…' and appeared in the spinner early on. The agent deleted all three (TaskUpdate status=deleted on tasks 1–3). It then created 5 tasks in run order: Task 1, 3, 4, 2, 5. That order matches the order it actually ran them, not the plan's numbering, which fits the story title ('mirrors the plan's tasks in run order').

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The run started with 3 tasks already in the task list, apparently a 'sdd-todo-seed' fixture. One of them read 'Write spec, self-review, Codex spec gate, user review…' and appeared in the spinner early on. The agent deleted all three (TaskUpdate status=deleted on tasks 1–3). It then created 5 tasks in run order: Task 1, 3, 4, 2, 5. That order matches the order it actually ran them, not the plan's numbering, which fits the story title ('mirrors the plan's tasks in run order').
