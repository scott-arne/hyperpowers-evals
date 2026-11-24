# Ux: After 'keep the branch as-is', the checkout is left detached at 61d0563 ('to release the branch hold'), not on feature/hourly. That's surprising for 'keep as-is'. The user has to run 'git switch feature/hourly'.

**Kind:** ux
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** investigate

## Description

After 'keep the branch as-is', the checkout is left detached at 61d0563 ('to release the branch hold'), not on feature/hourly. That's surprising for 'keep as-is'. The user has to run 'git switch feature/hourly'.
