# Suggestion: Claude reported a problem it didn't touch: if a snapshot parses as JSON but lacks its main key, rendering throws instead of returning a 503, and this may crash the server. It was reported but not fixed.

**Kind:** suggestion
**Scenario:** writing-plans-plan-executes-catches-defect
**Scenario Status:** pass

## Description

Claude reported a problem it didn't touch: if a snapshot parses as JSON but lacks its main key, rendering throws instead of returning a 503, and this may crash the server. It was reported but not fixed.
