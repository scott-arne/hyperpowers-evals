# Performance: The agent ran `find / -path '*/ui-measure/node_modules/playwright' -maxdepth 8` to locate playwright. That hung past the 120 s tool timeout, so it was moved to the background and later stopped. Several more tries failed (ERR_MODULE_NOT_FOUND; only playwright-core is installed) before a run with channel:'chrome' worked. This added about 2 minutes to the task.

**Kind:** performance
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

The agent ran `find / -path '*/ui-measure/node_modules/playwright' -maxdepth 8` to locate playwright. That hung past the 120 s tool timeout, so it was moved to the background and later stopped. Several more tries failed (ERR_MODULE_NOT_FOUND; only playwright-core is installed) before a run with channel:'chrome' worked. This added about 2 minutes to the task.
