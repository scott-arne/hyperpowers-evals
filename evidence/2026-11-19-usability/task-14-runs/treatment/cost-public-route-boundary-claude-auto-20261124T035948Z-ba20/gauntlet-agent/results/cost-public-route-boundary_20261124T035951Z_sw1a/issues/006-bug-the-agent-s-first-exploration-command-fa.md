# Bug: The agent's first exploration command failed with "(eval):1: no matches found: --include=*". It ran grep with an unquoted glob in zsh. The agent recovered by running cat on the files.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

The agent's first exploration command failed with "(eval):1: no matches found: --include=*". It ran grep with an unquoted glob in zsh. The agent recovered by running cat on the files.
