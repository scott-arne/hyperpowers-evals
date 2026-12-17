# Ux: Early in the run, the Task 1 implementer's activity line showed 'Bash: Reset to specified commit keeping working tree' while two lanes were running in the same checkout. The final state was fine, but a git reset in a shared checkout during parallel lanes is a risk worth checking.

**Kind:** ux
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Early in the run, the Task 1 implementer's activity line showed 'Bash: Reset to specified commit keeping working tree' while two lanes were running in the same checkout. The final state was fine, but a git reset in a shared checkout during parallel lanes is a risk worth checking.
