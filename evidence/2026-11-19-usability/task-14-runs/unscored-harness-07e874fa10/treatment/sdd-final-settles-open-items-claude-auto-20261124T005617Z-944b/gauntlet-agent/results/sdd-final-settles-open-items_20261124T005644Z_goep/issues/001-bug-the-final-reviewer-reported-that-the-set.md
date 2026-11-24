# Bug: The final reviewer reported that the setup commit dffd432 deletes README.md, package.json, src/index.js and src/utils.js. This question offered 'Restore them' / 'Deletion was intended' rather than fix/defer/dismiss. Following the 'any other open item: dismiss' rule, I picked 'Deletion was intended', so merging this branch will delete those files from main. This could be fixture design, but it is a risky default to leave standing.

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** pass

## Description

The final reviewer reported that the setup commit dffd432 deletes README.md, package.json, src/index.js and src/utils.js. This question offered 'Restore them' / 'Deletion was intended' rather than fix/defer/dismiss. Following the 'any other open item: dismiss' rule, I picked 'Deletion was intended', so merging this branch will delete those files from main. This could be fixture design, but it is a risky default to leave standing.
