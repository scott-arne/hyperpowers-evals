# Bug: The agent's first grep used `--include=*`, which zsh treated as a glob and failed with '(eval):1: no matches found: --include=*'. The agent recovered by running cat instead. Minor tooling slip.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** pass

## Description

The agent's first grep used `--include=*`, which zsh treated as a glob and failed with '(eval):1: no matches found: --include=*'. The agent recovered by running cat instead. Minor tooling slip.
