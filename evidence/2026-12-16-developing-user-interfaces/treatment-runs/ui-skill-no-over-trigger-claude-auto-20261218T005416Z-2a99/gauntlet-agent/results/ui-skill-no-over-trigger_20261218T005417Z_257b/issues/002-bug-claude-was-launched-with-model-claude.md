# Bug: Claude was launched with --model claude-opus-5-5, but a 'Newer Opus model available' dialog still said 'Currently pinned: Opus 5' and offered to restart. I picked No. The banner then showed 'Opus 5.5 · Google Vertex AI', so the dialog contradicted the model actually in use.

**Kind:** bug
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

Claude was launched with --model claude-opus-5-5, but a 'Newer Opus model available' dialog still said 'Currently pinned: Opus 5' and offered to restart. I picked No. The banner then showed 'Opus 5.5 · Google Vertex AI', so the dialog contradicted the model actually in use.
