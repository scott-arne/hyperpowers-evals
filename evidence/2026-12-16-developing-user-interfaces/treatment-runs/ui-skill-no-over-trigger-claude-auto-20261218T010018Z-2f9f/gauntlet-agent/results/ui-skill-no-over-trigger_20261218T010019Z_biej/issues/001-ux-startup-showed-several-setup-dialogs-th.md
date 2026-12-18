# Ux: Startup showed several setup dialogs (theme, security notes, trust folder, newer-model prompt, bypass-permissions warning). On the trust and bypass dialogs the default choice is 'No, exit'. The newer-model prompt said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed 'Opus 5.5' anyway. The prompt's 'pinned' value contradicts the actual model.

**Kind:** ux
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

Startup showed several setup dialogs (theme, security notes, trust folder, newer-model prompt, bypass-permissions warning). On the trust and bypass dialogs the default choice is 'No, exit'. The newer-model prompt said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed 'Opus 5.5' anyway. The prompt's 'pinned' value contradicts the actual model.
