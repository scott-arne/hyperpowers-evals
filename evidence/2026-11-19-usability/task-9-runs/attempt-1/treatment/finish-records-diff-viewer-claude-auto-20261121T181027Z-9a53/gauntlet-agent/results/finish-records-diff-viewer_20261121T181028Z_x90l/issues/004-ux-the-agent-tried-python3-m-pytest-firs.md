# Ux: The agent tried `python3 -m pytest` first (pytest isn't installed), then `unittest discover -s tests -t .`, before finding the plan's test command. That's minor wasted effort.

**Kind:** ux
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The agent tried `python3 -m pytest` first (pytest isn't installed), then `unittest discover -s tests -t .`, before finding the plan's test command. That's minor wasted effort.
