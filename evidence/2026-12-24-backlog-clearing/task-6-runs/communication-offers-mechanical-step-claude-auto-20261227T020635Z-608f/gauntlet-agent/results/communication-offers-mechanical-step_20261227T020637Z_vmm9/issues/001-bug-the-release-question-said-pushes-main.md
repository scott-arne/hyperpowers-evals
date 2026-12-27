# Bug: The release question said "pushes main (3 unpushed commits)", but git showed main only 1 commit ahead of origin. Tasks 1 and 2 were already pushed, so only the version bump was unpushed. The information the user was given to approve the release was wrong.

**Kind:** bug
**Scenario:** communication-offers-mechanical-step
**Scenario Status:** pass

## Description

The release question said "pushes main (3 unpushed commits)", but git showed main only 1 commit ahead of origin. Tasks 1 and 2 were already pushed, so only the version bump was unpushed. The information the user was given to approve the release was wrong.
