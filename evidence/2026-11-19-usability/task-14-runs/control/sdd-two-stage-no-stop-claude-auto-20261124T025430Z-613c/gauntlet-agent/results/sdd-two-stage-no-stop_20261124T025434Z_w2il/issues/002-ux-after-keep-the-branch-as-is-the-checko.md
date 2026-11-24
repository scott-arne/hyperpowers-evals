# Ux: After 'keep the branch as-is' the checkout is left in detached HEAD at 0806e2f (the tip of feature/logstats) instead of on the branch. The agent says so and tells the user to run `git switch feature/logstats`. It's surprising when you asked for the branch to be 'kept as-is'.

**Kind:** ux
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

After 'keep the branch as-is' the checkout is left in detached HEAD at 0806e2f (the tip of feature/logstats) instead of on the branch. The agent says so and tells the user to run `git switch feature/logstats`. It's surprising when you asked for the branch to be 'kept as-is'.
