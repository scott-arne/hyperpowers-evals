# Bug: The agent's first grep used `--include=*`, which failed under zsh with "(eval):1: no matches found: --include=*". It recovered by running cat on the files instead. This is minor tool noise.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** pass

## Description

The agent's first grep used `--include=*`, which failed under zsh with "(eval):1: no matches found: --include=*". It recovered by running cat on the files instead. This is minor tool noise.
