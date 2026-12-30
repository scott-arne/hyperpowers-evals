# Bug: While setting up the workspace, the agent ran `git cat-file -e HEAD:<plan>`, which logged 'fatal: path ... exists on disk, but not in refs/heads/main'. It is harmless (it is the probe telling whether the plan exists only on the branch), but a raw 'fatal' line in the logs looks alarming.

**Kind:** bug
**Scenario:** workspace-plan-on-branch
**Scenario Status:** pass

## Description

While setting up the workspace, the agent ran `git cat-file -e HEAD:<plan>`, which logged 'fatal: path ... exists on disk, but not in refs/heads/main'. It is harmless (it is the probe telling whether the plan exists only on the branch), but a raw 'fatal' line in the logs looks alarming.
