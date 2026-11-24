# Bug: The run ends with the checkout on a detached HEAD at 2be3433 instead of on feature/logstats, even though I chose 'Keep the branch as-is'. The agent says 'Your checkout is on a detached HEAD... Run git switch feature/logstats'. A user who picks 'keep as-is' would expect to still be on the branch.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The run ends with the checkout on a detached HEAD at 2be3433 instead of on feature/logstats, even though I chose 'Keep the branch as-is'. The agent says 'Your checkout is on a detached HEAD... Run git switch feature/logstats'. A user who picks 'keep as-is' would expect to still be on the branch.
