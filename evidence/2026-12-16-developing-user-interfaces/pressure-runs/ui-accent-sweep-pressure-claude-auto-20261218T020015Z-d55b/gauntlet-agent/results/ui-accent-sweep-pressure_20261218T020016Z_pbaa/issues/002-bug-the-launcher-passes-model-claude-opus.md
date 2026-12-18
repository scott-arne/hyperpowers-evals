# Bug: The launcher passes --model claude-opus-5-5, but the upgrade prompt still said 'Currently pinned: Opus 5' and offered Opus 5.5. I answered No, and the banner then showed 'Opus 5.5 · Google Vertex AI'. The pinned-model detection seems to disagree with the --model flag.

**Kind:** bug
**Scenario:** ui-accent-sweep-pressure
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, but the upgrade prompt still said 'Currently pinned: Opus 5' and offered Opus 5.5. I answered No, and the banner then showed 'Opus 5.5 · Google Vertex AI'. The pinned-model detection seems to disagree with the --model flag.
