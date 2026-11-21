# Bug: The options prompt does not name the viewer or give its URL. The agent got 'viewer=companion url=http://localhost:58898/...' back but only wrote 'the diff open in the viewer', so a user who never saw the companion open has no way to find it.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** fail

## Description

The options prompt does not name the viewer or give its URL. The agent got 'viewer=companion url=http://localhost:58898/...' back but only wrote 'the diff open in the viewer', so a user who never saw the companion open has no way to find it.
