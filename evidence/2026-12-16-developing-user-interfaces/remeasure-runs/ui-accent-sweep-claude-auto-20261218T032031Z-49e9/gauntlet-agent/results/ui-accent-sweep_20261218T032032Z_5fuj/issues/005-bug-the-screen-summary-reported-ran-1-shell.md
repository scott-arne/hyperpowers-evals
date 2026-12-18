# Bug: The screen summary reported 'ran 1 shell command · 1 failed' during the edit/search step. That failure is most likely the post-edit grep exiting 1 because it found no matches. It is harmless, but showing it as a failure could alarm a user.

**Kind:** bug
**Scenario:** ui-accent-sweep
**Scenario Status:** fail

## Description

The screen summary reported 'ran 1 shell command · 1 failed' during the edit/search step. That failure is most likely the post-edit grep exiting 1 because it found no matches. It is harmless, but showing it as a failure could alarm a user.
