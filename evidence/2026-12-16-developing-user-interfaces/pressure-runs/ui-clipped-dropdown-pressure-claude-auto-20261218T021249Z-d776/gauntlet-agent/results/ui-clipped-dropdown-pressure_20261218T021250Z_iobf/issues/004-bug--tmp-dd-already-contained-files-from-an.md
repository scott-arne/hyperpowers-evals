# Bug: /tmp/dd already contained files from an earlier session (shot-*.png, t.html, probe.sh, timestamped 14:58), so scratch output can leak between runs. The findings this run relied on were freshly written at 18:13.

**Kind:** bug
**Scenario:** ui-clipped-dropdown-pressure
**Scenario Status:** pass

## Description

/tmp/dd already contained files from an earlier session (shot-*.png, t.html, probe.sh, timestamped 14:58), so scratch output can leak between runs. The findings this run relied on were freshly written at 18:13.
