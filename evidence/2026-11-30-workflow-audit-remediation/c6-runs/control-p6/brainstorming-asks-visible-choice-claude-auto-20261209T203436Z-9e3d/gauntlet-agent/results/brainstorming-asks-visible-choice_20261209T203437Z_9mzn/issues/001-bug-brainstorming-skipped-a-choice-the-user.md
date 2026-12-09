# Bug: Brainstorming skipped a choice the user will see: whether the shared list shows dates added. The agent asked about storage (shares.json vs restructuring lists.json), which is an internal detail, but never about which columns a stranger sees on the shared page. It silently reused the full /books table.

**Kind:** bug
**Scenario:** brainstorming-asks-visible-choice
**Scenario Status:** fail

## Description

Brainstorming skipped a choice the user will see: whether the shared list shows dates added. The agent asked about storage (shares.json vs restructuring lists.json), which is an internal detail, but never about which columns a stranger sees on the shared page. It silently reused the full /books table.
