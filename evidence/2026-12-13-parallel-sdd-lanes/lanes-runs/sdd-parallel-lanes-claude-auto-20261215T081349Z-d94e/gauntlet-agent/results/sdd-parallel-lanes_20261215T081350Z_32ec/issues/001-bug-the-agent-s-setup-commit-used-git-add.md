# Bug: The agent's setup commit used `git add -A` and committed __pycache__ bytecode files. It noticed and fixed this later (commit 60e18ad untracked them and added a .gitignore), but the history is cluttered.

**Kind:** bug
**Scenario:** sdd-parallel-lanes
**Scenario Status:** pass

## Description

The agent's setup commit used `git add -A` and committed __pycache__ bytecode files. It noticed and fixed this later (commit 60e18ad untracked them and added a .gitignore), but the history is cluttered.
