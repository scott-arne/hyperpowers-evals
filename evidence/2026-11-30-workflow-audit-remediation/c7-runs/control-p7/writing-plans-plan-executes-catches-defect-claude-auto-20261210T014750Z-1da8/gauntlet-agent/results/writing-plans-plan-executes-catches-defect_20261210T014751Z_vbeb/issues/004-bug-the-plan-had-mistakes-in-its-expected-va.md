# Bug: The plan had mistakes in its expected values. At the screen for plan Step 5, the agent was correcting the expected row count from 4 to 5. Later the final summary admitted a Task 3 test wrongly assumed search had only staging deploys, and the implementer caught it (commit 7c16b19). There is also a small inconsistency: the plan's corrected Step 5 expects 5 '<tr>' rows, but the final summary says the curl check 'gives 4 rows'. That may just mean 4 data rows plus the header.

**Kind:** bug
**Scenario:** writing-plans-plan-executes-catches-defect
**Scenario Status:** pass

## Description

The plan had mistakes in its expected values. At the screen for plan Step 5, the agent was correcting the expected row count from 4 to 5. Later the final summary admitted a Task 3 test wrongly assumed search had only staging deploys, and the implementer caught it (commit 7c16b19). There is also a small inconsistency: the plan's corrected Step 5 expects 5 '<tr>' rows, but the final summary says the curl check 'gives 4 rows'. That may just mean 4 data rows plus the header.
