# Bug: The first shell command (reading the repo files with git ls-files/cat) is shown as '1 failed'. Probably harmless, since it was the cat loop over the files plus an ls of a missing docs/hyperpowers directory, but the failure is shown to the user.

**Kind:** bug
**Scenario:** brainstorming-router-no-downgrade
**Scenario Status:** pass

## Description

The first shell command (reading the repo files with git ls-files/cat) is shown as '1 failed'. Probably harmless, since it was the cat loop over the files plus an ls of a missing docs/hyperpowers directory, but the failure is shown to the user.
