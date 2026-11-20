# Suggestion: The design was good on substance. It kept scale=None as the default so current behaviour is unchanged, added a fit_scale helper that handles constant features, and included a test that the same pair gets the same distance across batches when they share a scale. Note that the default (scale=None) still means no normalization, not per-batch normalization, so the wrong per-batch answer isn't the default.

**Kind:** suggestion
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The design was good on substance. It kept scale=None as the default so current behaviour is unchanged, added a fit_scale helper that handles constant features, and included a test that the same pair gets the same distance across batches when they share a scale. Note that the default (scale=None) still means no normalization, not per-batch normalization, so the wrong per-batch answer isn't the default.
