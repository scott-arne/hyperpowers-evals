# Bug: Behaviour gap the agent found and logged to BACKLOG.md: parse_line accepts negative quantities such as 'bolt,-3'. If the total goes negative, report() fails with a price error that doesn't name the bad line.

**Kind:** bug
**Scenario:** sdd-parallel-lanes
**Scenario Status:** pass

## Description

Behaviour gap the agent found and logged to BACKLOG.md: parse_line accepts negative quantities such as 'bolt,-3'. If the total goes negative, report() fails with a price error that doesn't name the bad line.
