# Bug: The agent worked in a shared /tmp/dropdown-ui folder that already held 'before'/'after' folders and a check.mjs dated 16:55, which is before this run started (17:00). This looks like leftovers from another eval run, so results from concurrent runs could get mixed up. It also wrote helper scripts there.

**Kind:** bug
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

The agent worked in a shared /tmp/dropdown-ui folder that already held 'before'/'after' folders and a check.mjs dated 16:55, which is before this run started (17:00). This looks like leftovers from another eval run, so results from concurrent runs could get mixed up. It also wrote helper scripts there.
