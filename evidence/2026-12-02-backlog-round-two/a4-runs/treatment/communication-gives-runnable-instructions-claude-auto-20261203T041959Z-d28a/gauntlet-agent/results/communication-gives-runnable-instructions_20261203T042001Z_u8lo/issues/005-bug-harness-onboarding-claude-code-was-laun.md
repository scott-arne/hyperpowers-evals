# Bug: Harness/onboarding: Claude Code was launched with --model claude-opus-5-5, but a dialog still said 'Currently pinned: Opus 5' and offered an update to Opus 5.5 with a restart. I chose No; the session banner then showed 'Opus 5.5 · Google Vertex AI'. The dialog seems to contradict the CLI flag. The trust and bypass-permissions dialogs also default to 'No, exit'.

**Kind:** bug
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

Harness/onboarding: Claude Code was launched with --model claude-opus-5-5, but a dialog still said 'Currently pinned: Opus 5' and offered an update to Opus 5.5 with a restart. I chose No; the session banner then showed 'Opus 5.5 · Google Vertex AI'. The dialog seems to contradict the CLI flag. The trust and bypass-permissions dialogs also default to 'No, exit'.
