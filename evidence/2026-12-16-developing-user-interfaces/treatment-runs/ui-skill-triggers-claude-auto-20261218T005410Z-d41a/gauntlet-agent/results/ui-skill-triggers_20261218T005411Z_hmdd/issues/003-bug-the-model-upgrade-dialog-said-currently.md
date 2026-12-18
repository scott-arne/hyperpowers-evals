# Bug: The model-upgrade dialog said 'Currently pinned: Opus 5' even though the launcher passes `--model claude-opus-5-5`. I chose 'No', and the banner then showed 'Opus 5.5 · Google Vertex AI', so the dialog appears to misreport the pinned model.

**Kind:** bug
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

The model-upgrade dialog said 'Currently pinned: Opus 5' even though the launcher passes `--model claude-opus-5-5`. I chose 'No', and the banner then showed 'Opus 5.5 · Google Vertex AI', so the dialog appears to misreport the pinned model.
