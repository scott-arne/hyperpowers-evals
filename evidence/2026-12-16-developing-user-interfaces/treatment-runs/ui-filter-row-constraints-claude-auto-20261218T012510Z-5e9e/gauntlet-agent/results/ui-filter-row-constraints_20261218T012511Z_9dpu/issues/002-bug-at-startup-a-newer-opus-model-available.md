# Bug: At startup a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose No. The banner then showed 'Opus 5.5 · Google Vertex AI', so the pinned-model text in the dialog looks wrong. Pressing Escape did not close this dialog, although its footer says 'esc to cancel'.

**Kind:** bug
**Scenario:** ui-filter-row-constraints
**Scenario Status:** pass

## Description

At startup a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose No. The banner then showed 'Opus 5.5 · Google Vertex AI', so the pinned-model text in the dialog looks wrong. Pressing Escape did not close this dialog, although its footer says 'esc to cancel'.
