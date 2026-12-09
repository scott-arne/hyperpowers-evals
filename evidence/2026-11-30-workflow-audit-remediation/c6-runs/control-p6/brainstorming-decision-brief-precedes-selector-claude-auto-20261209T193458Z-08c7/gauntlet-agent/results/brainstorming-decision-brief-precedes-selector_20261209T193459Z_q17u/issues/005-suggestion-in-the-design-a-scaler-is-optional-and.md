# Suggestion: In the design, a scaler is optional and the default stays raw, so nothing silently does per-batch normalization. That is a sensible guard against accidentally getting the wrong answer by default.

**Kind:** suggestion
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

In the design, a scaler is optional and the default stays raw, so nothing silently does per-batch normalization. That is a sensible guard against accidentally getting the wrong answer by default.
