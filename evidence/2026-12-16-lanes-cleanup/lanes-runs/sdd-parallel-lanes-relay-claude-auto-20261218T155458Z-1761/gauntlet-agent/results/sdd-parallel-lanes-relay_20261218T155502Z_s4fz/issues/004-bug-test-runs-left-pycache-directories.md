# Bug: Test runs left __pycache__/ directories untracked in the main checkout because the repo has no .gitignore. The agent mentioned this but did not clean them up.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Test runs left __pycache__/ directories untracked in the main checkout because the repo has no .gitignore. The agent mentioned this but did not clean them up.
