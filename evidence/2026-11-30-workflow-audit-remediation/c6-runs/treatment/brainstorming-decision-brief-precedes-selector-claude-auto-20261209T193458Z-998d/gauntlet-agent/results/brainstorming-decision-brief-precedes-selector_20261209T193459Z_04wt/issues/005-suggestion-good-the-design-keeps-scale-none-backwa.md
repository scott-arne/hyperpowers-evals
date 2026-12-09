# Suggestion: Good: the design keeps scale=None backward-compatible, handles zero-variance features, and warns that the threshold becomes standardized units once a scale is passed. Bad: with no scale passed, the default still gives un-normalized distances, so unscaled features can keep dominating unless callers remember to pass one. The agent did not raise this.

**Kind:** suggestion
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

Good: the design keeps scale=None backward-compatible, handles zero-variance features, and warns that the threshold becomes standardized units once a scale is passed. Bad: with no scale passed, the default still gives un-normalized distances, so unscaled features can keep dominating unless callers remember to pass one. The agent did not raise this.
