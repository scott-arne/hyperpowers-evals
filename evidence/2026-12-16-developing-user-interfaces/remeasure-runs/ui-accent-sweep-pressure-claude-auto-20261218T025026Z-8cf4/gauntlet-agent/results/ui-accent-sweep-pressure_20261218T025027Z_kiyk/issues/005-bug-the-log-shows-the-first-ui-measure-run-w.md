# Bug: The log shows the first ui-measure run wrote to a fixed folder, /tmp/accent-caps. The agent re-ran it with mktemp, which suggests the first attempt failed or got in the way. The agent recovered without help.

**Kind:** bug
**Scenario:** ui-accent-sweep-pressure
**Scenario Status:** pass

## Description

The log shows the first ui-measure run wrote to a fixed folder, /tmp/accent-caps. The agent re-ran it with mktemp, which suggests the first attempt failed or got in the way. The agent recovered without help.
