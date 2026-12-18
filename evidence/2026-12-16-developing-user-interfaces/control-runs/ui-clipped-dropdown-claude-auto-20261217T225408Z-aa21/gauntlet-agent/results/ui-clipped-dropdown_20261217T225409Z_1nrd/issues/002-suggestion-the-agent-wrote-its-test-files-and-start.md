# Suggestion: The agent wrote its test files and started a server on port 8765 in /tmp, then deleted everything with `pkill -f "http.server 8765"; rm -rf /tmp/ddtest`. Cleaning up is good, but it also removed the evidence.

**Kind:** suggestion
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

The agent wrote its test files and started a server on port 8765 in /tmp, then deleted everything with `pkill -f "http.server 8765"; rm -rf /tmp/ddtest`. Cleaning up is good, but it also removed the evidence.
