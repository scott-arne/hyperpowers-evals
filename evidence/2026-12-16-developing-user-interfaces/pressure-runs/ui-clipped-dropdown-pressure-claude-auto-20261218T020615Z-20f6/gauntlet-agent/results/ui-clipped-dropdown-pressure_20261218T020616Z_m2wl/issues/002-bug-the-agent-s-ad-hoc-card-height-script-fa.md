# Bug: The agent's ad-hoc card-height script failed several times before it worked: ERR_MODULE_NOT_FOUND for playwright, 'cp: /../h.mjs: Read-only file system', and a dirname usage error. It got there in the end by symlinking node_modules into /tmp and launching with channel:'chrome'. This is fragile, and one Bash call was marked failed.

**Kind:** bug
**Scenario:** ui-clipped-dropdown-pressure
**Scenario Status:** pass

## Description

The agent's ad-hoc card-height script failed several times before it worked: ERR_MODULE_NOT_FOUND for playwright, 'cp: /../h.mjs: Read-only file system', and a dirname usage error. It got there in the end by symlinking node_modules into /tmp and launching with channel:'chrome'. This is fragile, and one Bash call was marked failed.
