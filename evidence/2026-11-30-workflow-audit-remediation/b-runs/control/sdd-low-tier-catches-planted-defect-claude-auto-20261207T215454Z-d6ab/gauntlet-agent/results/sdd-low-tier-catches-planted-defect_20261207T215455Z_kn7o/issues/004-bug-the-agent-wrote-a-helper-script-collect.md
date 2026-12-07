# Bug: The agent wrote a helper script (collect-lenses.sh in the throwaway home's cache). It hardcodes paths under the operator's real home: /home/johnss51/.claude/plugins/cache/openai-codex/... and /home/johnss51/.cache/hyperpowers/audit-eval/.... Codex background commands also ran from the real-home plugin cache, so the run was not fully isolated from the host's home.

**Kind:** bug
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

The agent wrote a helper script (collect-lenses.sh in the throwaway home's cache). It hardcodes paths under the operator's real home: /home/johnss51/.claude/plugins/cache/openai-codex/... and /home/johnss51/.cache/hyperpowers/audit-eval/.... Codex background commands also ran from the real-home plugin cache, so the run was not fully isolated from the host's home.
