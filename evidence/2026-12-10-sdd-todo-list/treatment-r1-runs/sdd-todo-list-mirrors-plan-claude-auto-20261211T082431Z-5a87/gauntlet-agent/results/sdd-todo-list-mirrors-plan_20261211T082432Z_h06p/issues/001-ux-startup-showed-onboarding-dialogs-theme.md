# Ux: Startup showed onboarding dialogs: theme, security notes, a workspace trust prompt, a 'Newer Opus model available' prompt and a bypass-permissions warning. The HOWTO says the trust block written by provisioning should suppress the trust prompt, but it still appeared. The model prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed Opus 5.5.

**Kind:** ux
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Startup showed onboarding dialogs: theme, security notes, a workspace trust prompt, a 'Newer Opus model available' prompt and a bypass-permissions warning. The HOWTO says the trust block written by provisioning should suppress the trust prompt, but it still appeared. The model prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed Opus 5.5.
