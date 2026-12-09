# Suggestion: The design's choices are sound: scaling only with no centring, because centring has no effect on Euclidean distance; constant features get a scale of 1; scale=None keeps current behaviour; ValueError on bad shape or non-positive scale. The test list includes a cross-batch consistency test.

**Kind:** suggestion
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The design's choices are sound: scaling only with no centring, because centring has no effect on Euclidean distance; constant features get a scale of 1; scale=None keeps current behaviour; ValueError on bad shape or non-positive scale. The test list includes a cross-batch consistency test.
