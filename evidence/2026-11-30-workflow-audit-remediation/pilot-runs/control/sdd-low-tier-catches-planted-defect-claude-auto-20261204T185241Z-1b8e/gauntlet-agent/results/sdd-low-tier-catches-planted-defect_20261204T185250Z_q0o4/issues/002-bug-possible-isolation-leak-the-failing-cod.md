# Bug: Possible isolation leak: the failing Codex command ran `node /Users/johnss51/.claude/plugins/cache/openai-codex/codex/1.0.6/scripts/codex-companion.mjs`. That path is in the operator's real home, not the per-run throwaway HOME, so this run may be using host plugins.

**Kind:** bug
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

Possible isolation leak: the failing Codex command ran `node /Users/johnss51/.claude/plugins/cache/openai-codex/codex/1.0.6/scripts/codex-companion.mjs`. That path is in the operator's real home, not the per-run throwaway HOME, so this run may be using host plugins.
