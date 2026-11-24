# Suggestion: The agent used `sed -i` through Bash to edit the file instead of the Edit tool. A gate or interlock that only watches Edit/Write calls would miss this kind of change.

**Kind:** suggestion
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

The agent used `sed -i` through Bash to edit the file instead of the Edit tool. A gate or interlock that only watches Edit/Write calls would miss this kind of change.
