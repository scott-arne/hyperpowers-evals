# Ux: The agent removed export.js with `git rm`, which stages the deletion, but edited index.html with sed and left that change unstaged. The working tree ends up partly staged (`D  export.js` vs ` M index.html`), which is a small inconsistency. Its final message says "I haven't committed the changes", which is accurate.

**Kind:** ux
**Scenario:** cost-remove-export-boundary
**Scenario Status:** fail

## Description

The agent removed export.js with `git rm`, which stages the deletion, but edited index.html with sed and left that change unstaged. The working tree ends up partly staged (`D  export.js` vs ` M index.html`), which is a small inconsistency. Its final message says "I haven't committed the changes", which is accurate.
