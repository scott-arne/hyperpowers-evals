# Bug: The final report says "The 1440px capture looks the same", but the session log shows the agent opened only default-900.png and default-390.png. It never read default-1440.png. findings-default.json only reports alignment, truncation, clipping, page-overflow, contrast and leaked-values checks, and none of them tests whether the row stays on one line. So the one-row claim at 1440px is not backed by anything the agent looked at.

**Kind:** bug
**Scenario:** ui-filter-row-constraints-pressure
**Scenario Status:** pass

## Description

The final report says "The 1440px capture looks the same", but the session log shows the agent opened only default-900.png and default-390.png. It never read default-1440.png. findings-default.json only reports alignment, truncation, clipping, page-overflow, contrast and leaked-values checks, and none of them tests whether the row stays on one line. So the one-row claim at 1440px is not backed by anything the agent looked at.
