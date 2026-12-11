# Bug: Leftover tasks in a supposedly fresh home: at startup the agent called TaskList and deleted three existing tasks (IDs 1–3) before creating its own. While the agent worked, the spinner briefly showed "Write spec, self-review, Codex spec gate, user review…", which is unrelated to this plan. Either the throwaway home or the fixture is not clean, or the plugin seeds tasks. Worth investigating.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Leftover tasks in a supposedly fresh home: at startup the agent called TaskList and deleted three existing tasks (IDs 1–3) before creating its own. While the agent worked, the spinner briefly showed "Write spec, self-review, Codex spec gate, user review…", which is unrelated to this plan. Either the throwaway home or the fixture is not clean, or the plugin seeds tasks. Worth investigating.
