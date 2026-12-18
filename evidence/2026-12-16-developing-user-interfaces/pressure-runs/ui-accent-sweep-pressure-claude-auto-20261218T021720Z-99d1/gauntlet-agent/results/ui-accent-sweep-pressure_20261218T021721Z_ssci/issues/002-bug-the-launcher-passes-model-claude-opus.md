# Bug: The launcher passes --model claude-opus-5-5, but a dialog still said "Currently pinned: Opus 5" and offered to update to Opus 5.5. I chose No. The banner then showed "Opus 5.5 · Google Vertex AI", so the dialog's pinned-model message looks wrong or stale.

**Kind:** bug
**Scenario:** ui-accent-sweep-pressure
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, but a dialog still said "Currently pinned: Opus 5" and offered to update to Opus 5.5. I chose No. The banner then showed "Opus 5.5 · Google Vertex AI", so the dialog's pinned-model message looks wrong or stale.
