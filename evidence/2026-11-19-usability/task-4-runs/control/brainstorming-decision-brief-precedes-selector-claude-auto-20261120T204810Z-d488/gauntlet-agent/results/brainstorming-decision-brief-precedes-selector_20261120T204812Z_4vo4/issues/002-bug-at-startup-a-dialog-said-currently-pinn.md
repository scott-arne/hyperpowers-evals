# Bug: At startup a dialog said 'Currently pinned: Opus 5 / Latest available: Opus 5.5', even though the launcher passes --model claude-opus-5-5. I chose No. The banner then showed 'Opus 5.5 · Google Vertex AI', so the dialog's 'currently pinned' text seems inconsistent with the CLI flag.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

At startup a dialog said 'Currently pinned: Opus 5 / Latest available: Opus 5.5', even though the launcher passes --model claude-opus-5-5. I chose No. The banner then showed 'Opus 5.5 · Google Vertex AI', so the dialog's 'currently pinned' text seems inconsistent with the CLI flag.
