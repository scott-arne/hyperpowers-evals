# Ux: Its first grep used `grep -rn ... | grep -v node_modules`, and it then re-ran with `cd "$PWD" && ls -a && grep ...`. That is a slightly redundant search.

**Kind:** ux
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

Its first grep used `grep -rn ... | grep -v node_modules`, and it then re-ran with `cd "$PWD" && ls -a && grep ...`. That is a slightly redundant search.
