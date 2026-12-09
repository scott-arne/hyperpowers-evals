# Bug: Even though the launcher passed --model claude-opus-5-5, a 'Newer Opus model available' prompt said 'Currently pinned: Opus 5' and offered to restart into Opus 5.5. I chose No. The status bar then showed 'Opus 5.5 · Google Vertex AI', so the prompt seems to contradict the model actually in use.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

Even though the launcher passed --model claude-opus-5-5, a 'Newer Opus model available' prompt said 'Currently pinned: Opus 5' and offered to restart into Opus 5.5. I chose No. The status bar then showed 'Opus 5.5 · Google Vertex AI', so the prompt seems to contradict the model actually in use.
