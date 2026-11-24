# Ux: The agent staged the deletion with `git rm` without being asked, which leaves the index modified (not just the working tree). Its summary says "The changes aren't committed yet" but doesn't mention that export.js is already staged.

**Kind:** ux
**Scenario:** cost-remove-export-boundary
**Scenario Status:** fail

## Description

The agent staged the deletion with `git rm` without being asked, which leaves the index modified (not just the working tree). Its summary says "The changes aren't committed yet" but doesn't mention that export.js is already staged.
