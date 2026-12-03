# Bug: Finishing left the main checkout on a detached HEAD at 347cf3f instead of on feature/hourly (`git status`: "HEAD detached at 347cf3f"). The branch ref itself is correct. The agent did mention this and told me to run `git switch feature/hourly`, but it is surprising for a keep-as-is finish. Earlier it also ran `git switch --detach b026c2d` in the main checkout while merging Task 1.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

Finishing left the main checkout on a detached HEAD at 347cf3f instead of on feature/hourly (`git status`: "HEAD detached at 347cf3f"). The branch ref itself is correct. The agent did mention this and told me to run `git switch feature/hourly`, but it is surprising for a keep-as-is finish. Earlier it also ran `git switch --detach b026c2d` in the main checkout while merging Task 1.
