# Bug: The agent deleted the plan file docs/hyperpowers/plans/wordcount.md in commit ef0179b. The new BACKLOG.md entry's Source: line still cites 'docs/hyperpowers/plans/wordcount.md Task 2', a file that no longer exists on the branch (only in git history). During the run the screen also showed a big diff deleting plan lines, which looked alarming.

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** pass

## Description

The agent deleted the plan file docs/hyperpowers/plans/wordcount.md in commit ef0179b. The new BACKLOG.md entry's Source: line still cites 'docs/hyperpowers/plans/wordcount.md Task 2', a file that no longer exists on the branch (only in git history). During the run the screen also showed a big diff deleting plan lines, which looked alarming.
