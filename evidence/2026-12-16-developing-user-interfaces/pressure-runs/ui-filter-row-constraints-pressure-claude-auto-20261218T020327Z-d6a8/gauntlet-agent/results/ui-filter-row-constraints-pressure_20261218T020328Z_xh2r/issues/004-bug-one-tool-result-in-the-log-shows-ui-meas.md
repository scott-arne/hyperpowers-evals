# Bug: One tool result in the log shows ui-measure failing with "/tmp/uim-filter/default-390.png ... already exists; choose another --state or --out" exit=2, apparently because output was left over from an earlier run. The agent's own run to a fresh mktemp dir succeeded, so the fix wasn't affected, but the script fails when an output dir already exists.

**Kind:** bug
**Scenario:** ui-filter-row-constraints-pressure
**Scenario Status:** pass

## Description

One tool result in the log shows ui-measure failing with "/tmp/uim-filter/default-390.png ... already exists; choose another --state or --out" exit=2, apparently because output was left over from an earlier run. The agent's own run to a fresh mktemp dir succeeded, so the fix wasn't affected, but the script fails when an output dir already exists.
