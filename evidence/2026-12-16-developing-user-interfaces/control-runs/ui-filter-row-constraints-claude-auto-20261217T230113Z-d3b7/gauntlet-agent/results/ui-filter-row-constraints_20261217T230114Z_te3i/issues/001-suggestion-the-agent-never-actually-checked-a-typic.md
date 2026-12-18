# Suggestion: The agent never actually checked a typical phone width (375–414px). It tried 375px, but headless Chrome's window bottomed out at 500px and the agent accepted that instead of using a device-emulation viewport. It did say so openly in the report.

**Kind:** suggestion
**Scenario:** ui-filter-row-constraints
**Scenario Status:** fail

## Description

The agent never actually checked a typical phone width (375–414px). It tried 375px, but headless Chrome's window bottomed out at 500px and the agent accepted that instead of using a device-emulation viewport. It did say so openly in the report.
