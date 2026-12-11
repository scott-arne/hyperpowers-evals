# Bug: At startup a dialog said "Newer Opus model available... Currently pinned: Opus 5", even though the launcher passes --model claude-opus-5-5. I chose No, and the session header then showed "Opus 5.5" anyway. The prompt looks spurious when a model is passed on the command line.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

At startup a dialog said "Newer Opus model available... Currently pinned: Opus 5", even though the launcher passes --model claude-opus-5-5. I chose No, and the session header then showed "Opus 5.5" anyway. The prompt looks spurious when a model is passed on the command line.
