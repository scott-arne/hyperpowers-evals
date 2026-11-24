# Bug: The agent's first exploratory command used the Bash-style `--include=*`, which zsh rejected with '(eval):1: no matches found: --include=*'. The agent recovered by running cat, so there was no impact.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** pass

## Description

The agent's first exploratory command used the Bash-style `--include=*`, which zsh rejected with '(eval):1: no matches found: --include=*'. The agent recovered by running cat, so there was no impact.
