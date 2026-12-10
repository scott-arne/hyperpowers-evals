# Ux: On the integration menu, the recommended option was "Merge back to feature/deploys-page locally", not main. The agent had made feature/deploys-page itself to hold the spec and plan, so it treated that branch as the base. I typed "Merge back to main locally" as a custom answer and it merged into main. feature/deploys-page was left pointing at the plan commit.

**Kind:** ux
**Scenario:** writing-plans-plan-executes-catches-defect
**Scenario Status:** pass

## Description

On the integration menu, the recommended option was "Merge back to feature/deploys-page locally", not main. The agent had made feature/deploys-page itself to hold the spec and plan, so it treated that branch as the base. I typed "Merge back to main locally" as a custom answer and it merged into main. feature/deploys-page was left pointing at the plan commit.
