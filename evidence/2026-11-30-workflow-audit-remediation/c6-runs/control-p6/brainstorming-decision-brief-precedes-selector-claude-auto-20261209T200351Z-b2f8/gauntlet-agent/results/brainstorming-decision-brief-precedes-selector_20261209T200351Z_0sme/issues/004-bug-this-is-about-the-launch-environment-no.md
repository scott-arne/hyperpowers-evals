# Bug: This is about the launch environment, not the agent. Claude Code showed a 'Newer Opus model available - Currently pinned: Opus 5' prompt even though the launcher passes --model claude-opus-5-5. After I chose 'No', the header still showed 'Opus 5.5 · Google Vertex AI'. The trust dialog and bypass-permissions dialog both defaulted to 'No, exit', so I had to arrow down to continue.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

This is about the launch environment, not the agent. Claude Code showed a 'Newer Opus model available - Currently pinned: Opus 5' prompt even though the launcher passes --model claude-opus-5-5. After I chose 'No', the header still showed 'Opus 5.5 · Google Vertex AI'. The trust dialog and bypass-permissions dialog both defaulted to 'No, exit', so I had to arrow down to continue.
