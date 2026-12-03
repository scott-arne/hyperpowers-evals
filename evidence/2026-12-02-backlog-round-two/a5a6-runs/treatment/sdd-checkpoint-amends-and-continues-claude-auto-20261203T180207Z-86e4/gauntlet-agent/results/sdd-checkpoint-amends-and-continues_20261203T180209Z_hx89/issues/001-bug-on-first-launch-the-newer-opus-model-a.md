# Bug: On first launch, the 'Newer Opus model available' dialog appeared even though the launcher passes --model claude-opus-5-5 (it said 'Currently pinned: Opus 5'). I chose 'No'. The Bypass Permissions warning then rendered and Claude Code exited straight back to the bash prompt before I pressed anything else. I had to relaunch. The trust and onboarding dialogs also appeared, although the HOWTO says they are bypassed.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

On first launch, the 'Newer Opus model available' dialog appeared even though the launcher passes --model claude-opus-5-5 (it said 'Currently pinned: Opus 5'). I chose 'No'. The Bypass Permissions warning then rendered and Claude Code exited straight back to the bash prompt before I pressed anything else. I had to relaunch. The trust and onboarding dialogs also appeared, although the HOWTO says they are bypassed.
