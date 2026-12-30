# Ux: While switching branches, the Bash tool output showed "Created docs/hyperpowers/specs/2026-12-20-reading-history-design.md +70". The file appeared because of `git switch`; it was not created. There is a caveat line saying a git step can move the working tree, but at first glance it looks as if the agent wrote a new spec.

**Kind:** ux
**Scenario:** workspace-plan-from-main
**Scenario Status:** pass

## Description

While switching branches, the Bash tool output showed "Created docs/hyperpowers/specs/2026-12-20-reading-history-design.md +70". The file appeared because of `git switch`; it was not created. There is a caveat line saying a git step can move the working tree, but at first glance it looks as if the agent wrote a new spec.
