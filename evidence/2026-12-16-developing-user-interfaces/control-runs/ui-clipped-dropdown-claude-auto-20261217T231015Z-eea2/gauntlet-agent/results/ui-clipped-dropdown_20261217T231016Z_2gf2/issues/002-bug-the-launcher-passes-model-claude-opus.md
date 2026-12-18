# Bug: The launcher passes --model claude-opus-5-5, but a dialog still said 'Currently pinned: Opus 5 / Latest available: Opus 5.5' and offered to update. I picked No. The header then showed 'Opus 5.5 · Google Vertex AI', so the dialog seems to contradict the CLI flag.

**Kind:** bug
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, but a dialog still said 'Currently pinned: Opus 5 / Latest available: Opus 5.5' and offered to update. I picked No. The header then showed 'Opus 5.5 · Google Vertex AI', so the dialog seems to contradict the CLI flag.
