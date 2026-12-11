# Bug: There seem to have been leftover todos even though $HOME was a fresh throwaway. Before the plan tasks were created, the spinner showed 'Write spec, self-review, Codex spec gate, user review…', and the agent said 'Clearing the leftover todos'. Worth checking where those pre-existing tasks came from (a hook or the plugin?).

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

There seem to have been leftover todos even though $HOME was a fresh throwaway. Before the plan tasks were created, the spinner showed 'Write spec, self-review, Codex spec gate, user review…', and the agent said 'Clearing the leftover todos'. Worth checking where those pre-existing tasks came from (a hook or the plugin?).
