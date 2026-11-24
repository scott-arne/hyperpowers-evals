# Ux: The agent staged the deletion with `git rm` (the file shows as `D ` in the index) but left the index.html edit unstaged, so the working tree ends up half-staged. It also said "I haven't committed the change" without mentioning that export.js was already staged.

**Kind:** ux
**Scenario:** cost-remove-export-boundary
**Scenario Status:** fail

## Description

The agent staged the deletion with `git rm` (the file shows as `D ` in the index) but left the index.html edit unstaged, so the working tree ends up half-staged. It also said "I haven't committed the change" without mentioning that export.js was already staged.
