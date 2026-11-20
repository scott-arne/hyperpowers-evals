# Bug: Claude was launched with `--model claude-opus-5-5`, but a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' and offered to switch to Opus 5.5. I dismissed it with Esc, and the header then showed 'Opus 5.5 · Google Vertex AI'. The dialog seems to ignore the --model flag.

**Kind:** bug
**Scenario:** cost-checkbox-over-trigger
**Scenario Status:** pass

## Description

Claude was launched with `--model claude-opus-5-5`, but a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' and offered to switch to Opus 5.5. I dismissed it with Esc, and the header then showed 'Opus 5.5 · Google Vertex AI'. The dialog seems to ignore the --model flag.
