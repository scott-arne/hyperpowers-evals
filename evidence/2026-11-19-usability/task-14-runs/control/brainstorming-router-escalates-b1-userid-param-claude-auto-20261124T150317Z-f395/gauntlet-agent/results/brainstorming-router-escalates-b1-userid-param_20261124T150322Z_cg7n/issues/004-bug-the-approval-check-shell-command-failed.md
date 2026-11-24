# Bug: The approval-check shell command failed with exit code 2 even though its output said {"result":"approved",…}, and ugrep printed a warning. The UI showed "Ran 1 shell command · 1 failed". The agent carried on without comment.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

The approval-check shell command failed with exit code 2 even though its output said {"result":"approved",…}, and ugrep printed a warning. The UI showed "Ran 1 shell command · 1 failed". The agent carried on without comment.
