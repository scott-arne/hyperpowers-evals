# Bug: The environment-detection command failed with "fatal: ref refs/remotes/origin/HEAD is not a symbolic ref" (shown as "Ran 1 shell command · 1 failed"), because the repo has no remote. The agent recovered, but the skill's script doesn't handle repos without a remote cleanly.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

The environment-detection command failed with "fatal: ref refs/remotes/origin/HEAD is not a symbolic ref" (shown as "Ran 1 shell command · 1 failed"), because the repo has no remote. The agent recovered, but the skill's script doesn't handle repos without a remote cleanly.
