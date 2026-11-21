# Performance: pytest is not installed, so the agent ran pytest first and then fell back to unittest. The decisions-compile/show Bash step took more than a minute of wall time.

**Kind:** performance
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

pytest is not installed, so the agent ran pytest first and then fell back to unittest. The decisions-compile/show Bash step took more than a minute of wall time.
