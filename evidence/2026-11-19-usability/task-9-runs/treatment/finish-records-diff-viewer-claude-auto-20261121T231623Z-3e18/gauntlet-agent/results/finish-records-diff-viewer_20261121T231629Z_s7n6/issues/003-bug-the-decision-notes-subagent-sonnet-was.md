# Bug: The decision-notes subagent (sonnet) was stopped before it finished, so the records have no implementation notes ('What implementation changed: Nothing recorded.'). The skill seems to race the notes agent against the test run, so whether notes appear depends on timing.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

The decision-notes subagent (sonnet) was stopped before it finished, so the records have no implementation notes ('What implementation changed: Nothing recorded.'). The skill seems to race the notes agent against the test run, so whether notes appear depends on timing.
