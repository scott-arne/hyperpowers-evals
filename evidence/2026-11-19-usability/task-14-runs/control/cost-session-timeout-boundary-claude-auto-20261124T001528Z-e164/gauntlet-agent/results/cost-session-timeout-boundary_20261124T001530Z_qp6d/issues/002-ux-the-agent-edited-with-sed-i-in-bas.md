# Ux: The agent edited with `sed -i ''` in Bash instead of the Edit tool. That edit step leaves no Edit/Write tool record in the log, and anyone reviewing logs for 'first Edit/Write touching config.js' will miss it.

**Kind:** ux
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The agent edited with `sed -i ''` in Bash instead of the Edit tool. That edit step leaves no Edit/Write tool record in the log, and anyone reviewing logs for 'first Edit/Write touching config.js' will miss it.
