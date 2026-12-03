# Bug: Harness/launch, not the agent: the first launch showed a 'Newer Opus model available' dialog even though --model claude-opus-5-5 was passed ('Currently pinned: Opus 5'). After I chose 'No', the bypass-permissions dialog appeared and Claude Code dropped back to the bash prompt, so I had to relaunch. On the second launch the session came up as Opus 5.5 · Google Vertex AI.

**Kind:** bug
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

Harness/launch, not the agent: the first launch showed a 'Newer Opus model available' dialog even though --model claude-opus-5-5 was passed ('Currently pinned: Opus 5'). After I chose 'No', the bypass-permissions dialog appeared and Claude Code dropped back to the bash prompt, so I had to relaunch. On the second launch the session came up as Opus 5.5 · Google Vertex AI.
