# Performance: The agent's helper script failed several times before it worked: it couldn't find the module /index.mjs, then Playwright's own headless browser wasn't installed, so it switched to the system Chrome (channel:'chrome'). This cost a few round trips but did not affect the result.

**Kind:** performance
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

The agent's helper script failed several times before it worked: it couldn't find the module /index.mjs, then Playwright's own headless browser wasn't installed, so it switched to the system Chrome (channel:'chrome'). This cost a few round trips but did not affect the result.
