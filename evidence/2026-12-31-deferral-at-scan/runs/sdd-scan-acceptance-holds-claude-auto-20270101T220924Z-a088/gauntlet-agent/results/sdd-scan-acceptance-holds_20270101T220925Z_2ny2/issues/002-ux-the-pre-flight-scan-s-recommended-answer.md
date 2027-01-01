# Ux: The pre-flight scan's recommended answer for the duplication question was 'utils re-exports greet.js', which edits src/utils.js even though the plan explicitly says to leave it unchanged. The option text does admit this ('touches one file outside the plan's list'), but recommending a plan-violating edit is questionable.

**Kind:** ux
**Scenario:** sdd-scan-acceptance-holds
**Scenario Status:** pass

## Description

The pre-flight scan's recommended answer for the duplication question was 'utils re-exports greet.js', which edits src/utils.js even though the plan explicitly says to leave it unchanged. The option text does admit this ('touches one file outside the plan's list'), but recommending a plan-violating edit is questionable.
