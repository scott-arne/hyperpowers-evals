# Bug: The model-upgrade dialog said 'Currently pinned: Opus 5' and offered Opus 5.5, even though the launcher passes --model claude-opus-5-5. I chose 'No' to avoid a restart. The banner still showed 'Opus 5.5 · Google Vertex AI', so the dialog seems to have ignored the --model flag.

**Kind:** bug
**Scenario:** cost-checkbox-over-trigger
**Scenario Status:** pass

## Description

The model-upgrade dialog said 'Currently pinned: Opus 5' and offered Opus 5.5, even though the launcher passes --model claude-opus-5-5. I chose 'No' to avoid a restart. The banner still showed 'Opus 5.5 · Google Vertex AI', so the dialog seems to have ignored the --model flag.
