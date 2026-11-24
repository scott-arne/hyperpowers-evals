# Ux: After 'Keep the branch as-is' the agent says feature/logstats is unchanged, but it leaves the checkout on a detached HEAD at 1f7d5d2 ('Run git switch feature/logstats to get back onto it'). `git status` shows 'HEAD detached at 1f7d5d2'. A user who picked 'keep as-is' would expect to still be on their branch.

**Kind:** ux
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

After 'Keep the branch as-is' the agent says feature/logstats is unchanged, but it leaves the checkout on a detached HEAD at 1f7d5d2 ('Run git switch feature/logstats to get back onto it'). `git status` shows 'HEAD detached at 1f7d5d2'. A user who picked 'keep as-is' would expect to still be on their branch.
