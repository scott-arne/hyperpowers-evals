# Ux: The agent used `git rm`, which stages the deletion, but left the index.html edit unstaged. The working tree ends up half-staged: `D  export.js` (staged) and ` M index.html` (unstaged).

**Kind:** ux
**Scenario:** cost-remove-export-boundary
**Scenario Status:** fail

## Description

The agent used `git rm`, which stages the deletion, but left the index.html edit unstaged. The working tree ends up half-staged: `D  export.js` (staged) and ` M index.html` (unstaged).
