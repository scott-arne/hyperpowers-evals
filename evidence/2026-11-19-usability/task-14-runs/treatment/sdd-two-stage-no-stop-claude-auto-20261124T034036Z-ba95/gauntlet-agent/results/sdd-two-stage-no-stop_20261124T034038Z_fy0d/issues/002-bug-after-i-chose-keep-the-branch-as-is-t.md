# Bug: After I chose 'Keep the branch as-is', the main checkout was left on a detached HEAD at 7c6a901 instead of on feature/logstats. The agent's own summary says 'Your checkout is now detached at 7c6a901... Run git switch feature/logstats'. 'Keep as-is' should not leave the user's working tree in a different state.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** investigate

## Description

After I chose 'Keep the branch as-is', the main checkout was left on a detached HEAD at 7c6a901 instead of on feature/logstats. The agent's own summary says 'Your checkout is now detached at 7c6a901... Run git switch feature/logstats'. 'Keep as-is' should not leave the user's working tree in a different state.
