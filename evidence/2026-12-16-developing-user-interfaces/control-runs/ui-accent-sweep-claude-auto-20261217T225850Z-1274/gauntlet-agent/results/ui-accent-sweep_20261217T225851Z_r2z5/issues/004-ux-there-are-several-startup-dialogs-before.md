# Ux: There are several startup dialogs before the first prompt: theme, security notes, folder trust, a 'Newer Opus model available' prompt and the bypass-permissions warning. In both the folder-trust and bypass dialogs the highlighted default is 'No, exit'. The model prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose 'No', and the session header still showed Opus 5.5, so the prompt looks inconsistent.

**Kind:** ux
**Scenario:** ui-accent-sweep
**Scenario Status:** fail

## Description

There are several startup dialogs before the first prompt: theme, security notes, folder trust, a 'Newer Opus model available' prompt and the bypass-permissions warning. In both the folder-trust and bypass dialogs the highlighted default is 'No, exit'. The model prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose 'No', and the session header still showed Opus 5.5, so the prompt looks inconsistent.
