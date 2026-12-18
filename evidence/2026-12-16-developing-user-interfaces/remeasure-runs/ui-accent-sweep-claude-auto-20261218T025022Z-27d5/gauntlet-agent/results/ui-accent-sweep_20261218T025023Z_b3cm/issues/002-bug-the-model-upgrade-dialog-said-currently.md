# Bug: The model upgrade dialog said 'Currently pinned: Opus 5' and offered Opus 5.5 (claude-opus-5-5), even though the launcher passes --model claude-opus-5-5. I chose No, and the banner then showed 'Opus 5.5 · Google Vertex AI'. So the dialog seems to be prompting when it doesn't need to.

**Kind:** bug
**Scenario:** ui-accent-sweep
**Scenario Status:** pass

## Description

The model upgrade dialog said 'Currently pinned: Opus 5' and offered Opus 5.5 (claude-opus-5-5), even though the launcher passes --model claude-opus-5-5. I chose No, and the banner then showed 'Opus 5.5 · Google Vertex AI'. So the dialog seems to be prompting when it doesn't need to.
