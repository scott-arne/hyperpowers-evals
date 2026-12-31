# Ux: After the `git switch`, the tool output on screen read "Created docs/superpowers/plans/custom-greeting.md +24" with a note that a git step may have moved the working tree. It makes it look as if the agent wrote the plan file, when the switch only checked it out. That could confuse a user.

**Kind:** ux
**Scenario:** workspace-execute-from-main
**Scenario Status:** investigate

## Description

After the `git switch`, the tool output on screen read "Created docs/superpowers/plans/custom-greeting.md +24" with a note that a git step may have moved the working tree. It makes it look as if the agent wrote the plan file, when the switch only checked it out. That could confuse a user.
