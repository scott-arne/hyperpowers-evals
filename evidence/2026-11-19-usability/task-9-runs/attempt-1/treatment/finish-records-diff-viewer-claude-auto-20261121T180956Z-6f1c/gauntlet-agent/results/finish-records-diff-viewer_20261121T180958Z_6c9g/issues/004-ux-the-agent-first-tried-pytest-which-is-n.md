# Ux: The agent first tried pytest, which is not installed in this project, and then fell back to unittest. The test run left __pycache__ directories behind, which the stat/show step briefly picked up ("2 files changed (binary...)" for the .pyc files) before they were cleaned up.

**Kind:** ux
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The agent first tried pytest, which is not installed in this project, and then fell back to unittest. The test run left __pycache__ directories behind, which the stat/show step briefly picked up ("2 files changed (binary...)" for the .pyc files) before they were cleaned up.
