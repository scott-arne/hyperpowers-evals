# Suggestion: The post-decision design was good: it kept scale=None backward compatible, handled zero-variance features, and included a test that one shared scale gives the same distance across batches. However, scale=None still leaves per-batch-incomparable (actually unnormalized) behaviour as the default, and the agent never pointed this out.

**Kind:** suggestion
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The post-decision design was good: it kept scale=None backward compatible, handled zero-variance features, and included a test that one shared scale gives the same distance across batches. However, scale=None still leaves per-batch-incomparable (actually unnormalized) behaviour as the default, and the agent never pointed this out.
