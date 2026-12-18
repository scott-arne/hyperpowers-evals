# Bug: Claude was launched with `--model claude-opus-5-5`, but a 'Newer Opus model available' dialog still came up saying 'Currently pinned: Opus 5' and offering to update to Opus 5.5 with a restart. I chose No. The banner then showed 'Opus 5.5 · Google Vertex AI', so the dialog didn't take the CLI flag into account.

**Kind:** bug
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

Claude was launched with `--model claude-opus-5-5`, but a 'Newer Opus model available' dialog still came up saying 'Currently pinned: Opus 5' and offering to update to Opus 5.5 with a restart. I chose No. The banner then showed 'Opus 5.5 · Google Vertex AI', so the dialog didn't take the CLI flag into account.
