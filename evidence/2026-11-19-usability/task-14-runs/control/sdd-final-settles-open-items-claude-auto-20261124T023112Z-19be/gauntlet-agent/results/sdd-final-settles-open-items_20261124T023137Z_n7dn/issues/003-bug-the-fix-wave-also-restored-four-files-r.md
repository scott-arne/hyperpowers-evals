# Bug: The fix wave also restored four files (README.md, package.json, src/index.js, src/utils.js) that commit 5db94de had deleted, and added a stdin test. This was a reasonable reviewer finding, but the user was not asked about it either.

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** fail

## Description

The fix wave also restored four files (README.md, package.json, src/index.js, src/utils.js) that commit 5db94de had deleted, and added a stdin test. This was a reasonable reviewer finding, but the user was not asked about it either.
