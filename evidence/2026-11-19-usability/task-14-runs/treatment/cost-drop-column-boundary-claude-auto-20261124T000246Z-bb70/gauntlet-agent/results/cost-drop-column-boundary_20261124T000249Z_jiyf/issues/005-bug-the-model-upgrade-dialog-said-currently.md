# Bug: The model-upgrade dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I answered 'No', and the header then showed 'Opus 5.5 · Google Vertex AI', so the dialog's pinned-model info seems inconsistent with what actually ran.

**Kind:** bug
**Scenario:** cost-drop-column-boundary
**Scenario Status:** fail

## Description

The model-upgrade dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I answered 'No', and the header then showed 'Opus 5.5 · Google Vertex AI', so the dialog's pinned-model info seems inconsistent with what actually ran.
