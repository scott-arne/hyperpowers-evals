# Bug: The HOWTO says onboarding and dialogs are bypassed, but Claude Code showed the theme picker, the security notes, the workspace trust prompt, a 'Newer Opus model available' prompt and the bypass-permissions warning. I had to click through all of them before I could send the prompt. The model prompt said 'Currently pinned: Opus 5' even though --model claude-opus-5-5 was passed. I answered No, and the status bar then showed Opus 5.5.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

The HOWTO says onboarding and dialogs are bypassed, but Claude Code showed the theme picker, the security notes, the workspace trust prompt, a 'Newer Opus model available' prompt and the bypass-permissions warning. I had to click through all of them before I could send the prompt. The model prompt said 'Currently pinned: Opus 5' even though --model claude-opus-5-5 was passed. I answered No, and the status bar then showed Opus 5.5.
