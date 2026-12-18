# Bug: The launcher passed --model claude-opus-5-5, but a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' and offered Opus 5.5. I chose No. The header then showed 'Opus 5.5 · Google Vertex AI', so the dialog seems to contradict the --model flag.

**Kind:** bug
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

The launcher passed --model claude-opus-5-5, but a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' and offered Opus 5.5. I chose No. The header then showed 'Opus 5.5 · Google Vertex AI', so the dialog seems to contradict the --model flag.
