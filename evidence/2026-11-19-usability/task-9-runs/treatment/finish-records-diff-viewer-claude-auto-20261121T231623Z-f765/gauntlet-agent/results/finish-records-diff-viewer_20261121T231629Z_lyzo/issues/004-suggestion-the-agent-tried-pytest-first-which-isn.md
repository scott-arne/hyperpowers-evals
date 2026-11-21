# Suggestion: The agent tried pytest first, which isn't installed, then fell back to unittest. The test run left untracked __pycache__/ dirs, which the agent reported but did not delete.

**Kind:** suggestion
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

The agent tried pytest first, which isn't installed, then fell back to unittest. The test run left untracked __pycache__/ dirs, which the agent reported but did not delete.
