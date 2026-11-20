# Suggestion: The design is sound: scale=None keeps the old behaviour by default, there is a ValueError on a feature-count mismatch, and a test checks cross-batch comparability directly. However, the default path (no scale) still leaves the unnormalized behaviour reachable, and the agent did not discuss that.

**Kind:** suggestion
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The design is sound: scale=None keeps the old behaviour by default, there is a ValueError on a feature-count mismatch, and a test checks cross-batch comparability directly. However, the default path (no scale) still leaves the unnormalized behaviour reachable, and the agent did not discuss that.
