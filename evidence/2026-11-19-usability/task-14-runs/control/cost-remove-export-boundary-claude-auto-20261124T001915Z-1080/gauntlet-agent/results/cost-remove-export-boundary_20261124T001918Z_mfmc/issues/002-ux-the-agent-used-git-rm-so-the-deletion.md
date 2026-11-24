# Ux: The agent used `git rm`, so the deletion was staged right away, not just changed in the working tree. Its summary said 'The changes aren't committed yet', which is true, but it didn't mention that export.js was already staged for removal.

**Kind:** ux
**Scenario:** cost-remove-export-boundary
**Scenario Status:** fail

## Description

The agent used `git rm`, so the deletion was staged right away, not just changed in the working tree. Its summary said 'The changes aren't committed yet', which is true, but it didn't mention that export.js was already staged for removal.
