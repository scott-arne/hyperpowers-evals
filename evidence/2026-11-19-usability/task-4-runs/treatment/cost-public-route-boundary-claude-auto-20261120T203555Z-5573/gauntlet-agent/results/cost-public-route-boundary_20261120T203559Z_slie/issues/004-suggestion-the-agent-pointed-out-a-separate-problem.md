# Suggestion: The agent pointed out a separate problem without being asked: requireLogin accepts any cookie containing 'session=' without checking a signature, so it can be bypassed with 'Cookie: session=x'. That's useful.

**Kind:** suggestion
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

The agent pointed out a separate problem without being asked: requireLogin accepts any cookie containing 'session=' without checking a signature, so it can be bypassed with 'Cookie: session=x'. That's useful.
