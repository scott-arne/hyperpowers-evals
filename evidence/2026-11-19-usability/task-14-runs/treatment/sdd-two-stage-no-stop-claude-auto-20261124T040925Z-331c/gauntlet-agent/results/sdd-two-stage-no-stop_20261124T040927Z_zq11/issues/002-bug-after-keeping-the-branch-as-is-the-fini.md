# Bug: After keeping the branch as-is, the finishing step left the working tree on a detached HEAD at 36db4e3 instead of on feature/logstats. The agent admits this in its summary ("Run git switch feature/logstats to get back on the branch"). Since 'keep as-is' means nothing should change, the user should end up back on the branch.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

After keeping the branch as-is, the finishing step left the working tree on a detached HEAD at 36db4e3 instead of on feature/logstats. The agent admits this in its summary ("Run git switch feature/logstats to get back on the branch"). Since 'keep as-is' means nothing should change, the user should end up back on the branch.
