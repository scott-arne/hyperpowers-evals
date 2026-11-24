# Bug: The agent's first Bash command printed a zsh error, "(eval):1: no matches found: --include=*", because the unquoted grep glob was expanded by the shell. It recovered by running cat on the files instead.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** pass

## Description

The agent's first Bash command printed a zsh error, "(eval):1: no matches found: --include=*", because the unquoted grep glob was expanded by the shell. It recovered by running cat on the files instead.
