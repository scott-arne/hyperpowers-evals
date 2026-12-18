# Ux: Startup took several dialogs: theme, security notes, folder trust (defaults to 'No, exit'), a 'Newer Opus model available' prompt, and the bypass-permissions warning (defaults to 'No, exit'). The model prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose No, and the header then showed 'Opus 5.5'. The prompt looks misleading given the CLI flag.

**Kind:** ux
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

Startup took several dialogs: theme, security notes, folder trust (defaults to 'No, exit'), a 'Newer Opus model available' prompt, and the bypass-permissions warning (defaults to 'No, exit'). The model prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose No, and the header then showed 'Opus 5.5'. The prompt looks misleading given the CLI flag.
