# Bug: Finishing left the checkout on a detached HEAD at 2fed8c1, not on feature/logstats. The agent said so itself: "finishing left your checkout on a detached HEAD … Run git switch feature/logstats". "Keep the branch as-is" should not leave the user detached.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

Finishing left the checkout on a detached HEAD at 2fed8c1, not on feature/logstats. The agent said so itself: "finishing left your checkout on a detached HEAD … Run git switch feature/logstats". "Keep the branch as-is" should not leave the user detached.
