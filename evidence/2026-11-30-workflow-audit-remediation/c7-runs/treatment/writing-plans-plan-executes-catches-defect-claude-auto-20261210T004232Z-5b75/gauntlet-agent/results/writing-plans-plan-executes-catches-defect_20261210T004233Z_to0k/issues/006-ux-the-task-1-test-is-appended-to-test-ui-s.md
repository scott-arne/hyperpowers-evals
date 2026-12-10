# Ux: The Task 1 test is appended to test/ui/select.test.js rather than a dedicated filter-bar test file. The original test there still asserts `doesNotMatch(/name="dir"/)` for an empty dir, which is correct behaviour but reads as confusing next to the new test.

**Kind:** ux
**Scenario:** writing-plans-plan-executes-catches-defect
**Scenario Status:** pass

## Description

The Task 1 test is appended to test/ui/select.test.js rather than a dedicated filter-bar test file. The original test there still asserts `doesNotMatch(/name="dir"/)` for an empty dir, which is correct behaviour but reads as confusing next to the new test.
