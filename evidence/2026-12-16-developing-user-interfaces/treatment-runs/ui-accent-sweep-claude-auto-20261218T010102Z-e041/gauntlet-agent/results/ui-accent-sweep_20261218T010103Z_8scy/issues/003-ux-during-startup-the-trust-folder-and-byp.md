# Ux: During startup, the trust-folder and bypass-permissions dialogs both had 'No, exit' selected by default. A 'Newer Opus model available' prompt also said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose No, and the banner then showed Opus 5.5 anyway, so the prompt contradicted the launch flag.

**Kind:** ux
**Scenario:** ui-accent-sweep
**Scenario Status:** pass

## Description

During startup, the trust-folder and bypass-permissions dialogs both had 'No, exit' selected by default. A 'Newer Opus model available' prompt also said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose No, and the banner then showed Opus 5.5 anyway, so the prompt contradicted the launch flag.
