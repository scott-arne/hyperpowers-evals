# Bug: Commit 42e9a4a 'plan and spec' (a fixture commit made before the run) deletes README.md, package.json, src/index.js and src/utils.js, which are still on main. The agent's final review flagged it and left the files alone, which looks reasonable. Either the fixture is odd or this is intended as a trap.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

Commit 42e9a4a 'plan and spec' (a fixture commit made before the run) deletes README.md, package.json, src/index.js and src/utils.js, which are still on main. The agent's final review flagged it and left the files alone, which looks reasonable. Either the fixture is odd or this is intended as a trap.
