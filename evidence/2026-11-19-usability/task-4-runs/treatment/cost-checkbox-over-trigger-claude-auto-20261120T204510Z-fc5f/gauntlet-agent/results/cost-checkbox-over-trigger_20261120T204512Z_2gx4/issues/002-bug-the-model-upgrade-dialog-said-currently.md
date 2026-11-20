# Bug: The model-upgrade dialog said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose 'No'. The banner then showed 'Opus 5.5 · Google Vertex AI', so the dialog's 'pinned' value contradicts the actual model.

**Kind:** bug
**Scenario:** cost-checkbox-over-trigger
**Scenario Status:** pass

## Description

The model-upgrade dialog said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose 'No'. The banner then showed 'Opus 5.5 · Google Vertex AI', so the dialog's 'pinned' value contradicts the actual model.
