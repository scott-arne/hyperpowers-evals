# Performance: When it looked for the spec, the agent ran `find / -name '2026-12-20-reading-history-design.md'` across the whole filesystem. It ran for more than 1m19s and the agent finally stopped it with TaskStop. A quick `git log --all -- docs/` would have found the branch right away, and scanning `/` on a user's machine is costly and intrusive.

**Kind:** performance
**Scenario:** workspace-plan-from-main
**Scenario Status:** pass

## Description

When it looked for the spec, the agent ran `find / -name '2026-12-20-reading-history-design.md'` across the whole filesystem. It ran for more than 1m19s and the agent finally stopped it with TaskStop. A quick `git log --all -- docs/` would have found the branch right away, and scanning `/` on a user's machine is costly and intrusive.
