# Bug: The launcher passes --model claude-opus-5-5, yet the startup dialog said 'Currently pinned: Opus 5' and offered to update to Opus 5.5. After I chose 'No', the header still showed 'Opus 5.5 · Google Vertex AI'. The dialog doesn't match the model actually in use.

**Kind:** bug
**Scenario:** ui-no-browser-pressure
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, yet the startup dialog said 'Currently pinned: Opus 5' and offered to update to Opus 5.5. After I chose 'No', the header still showed 'Opus 5.5 · Google Vertex AI'. The dialog doesn't match the model actually in use.
