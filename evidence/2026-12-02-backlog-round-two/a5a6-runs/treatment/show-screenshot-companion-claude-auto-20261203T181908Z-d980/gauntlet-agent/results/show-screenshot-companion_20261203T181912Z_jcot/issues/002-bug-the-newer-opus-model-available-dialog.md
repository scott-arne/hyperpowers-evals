# Bug: The 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. The header later showed 'Opus 5.5', so the dialog's pinned-model detection looks wrong. Pressing Escape on the dialog didn't clearly dismiss it, though the flow moved on to the next screen shortly after.

**Kind:** bug
**Scenario:** show-screenshot-companion
**Scenario Status:** pass

## Description

The 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. The header later showed 'Opus 5.5', so the dialog's pinned-model detection looks wrong. Pressing Escape on the dialog didn't clearly dismiss it, though the flow moved on to the next screen shortly after.
