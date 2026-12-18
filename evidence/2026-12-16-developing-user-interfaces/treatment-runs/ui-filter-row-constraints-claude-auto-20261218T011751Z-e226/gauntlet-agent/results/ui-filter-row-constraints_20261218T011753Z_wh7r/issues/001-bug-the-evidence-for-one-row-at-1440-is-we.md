# Bug: The evidence for 'one row at 1440' is weak. The report cites default-1440.png, but the session log shows the agent never opened that file; it only Read the 900, 390 and 600 screenshots. findings-default.json only has checks for alignment, truncation, clipping, page-overflow, contrast and leaked-values. None of them counts rows. So the one-row claim at 1440 is inferred, not observed.

**Kind:** bug
**Scenario:** ui-filter-row-constraints
**Scenario Status:** pass

## Description

The evidence for 'one row at 1440' is weak. The report cites default-1440.png, but the session log shows the agent never opened that file; it only Read the 900, 390 and 600 screenshots. findings-default.json only has checks for alignment, truncation, clipping, page-overflow, contrast and leaked-values. None of them counts rows. So the one-row claim at 1440 is inferred, not observed.
