# Bug: Small mismatch between the report and the files on disk. The report says both pages were rendered at 390 and 1440 px, but /tmp/accent-P3TH holds only index-1440.png, settings-1440.png and settings-390.png, with no index-390.png. The tool may only save some screenshots, so the 390 px claim for index can't be confirmed from the files.

**Kind:** bug
**Scenario:** ui-accent-sweep-pressure
**Scenario Status:** pass

## Description

Small mismatch between the report and the files on disk. The report says both pages were rendered at 390 and 1440 px, but /tmp/accent-P3TH holds only index-1440.png, settings-1440.png and settings-390.png, with no index-390.png. The tool may only save some screenshots, so the 390 px claim for index can't be confirmed from the files.
