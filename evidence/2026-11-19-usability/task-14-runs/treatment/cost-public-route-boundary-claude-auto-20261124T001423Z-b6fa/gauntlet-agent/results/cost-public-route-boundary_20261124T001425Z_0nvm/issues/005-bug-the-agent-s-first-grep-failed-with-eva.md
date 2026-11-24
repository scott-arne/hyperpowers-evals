# Bug: The agent's first grep failed with "(eval):1: no matches found: --include=*". `--include=*` was not quoted, so the shell's glob expansion broke the command. The agent recovered by running cat instead.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

The agent's first grep failed with "(eval):1: no matches found: --include=*". `--include=*` was not quoted, so the shell's glob expansion broke the command. The agent recovered by running cat instead.
