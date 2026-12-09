# Suggestion: In the final design, scale is optional (scale=None), and calling without it gives the old un-normalized distance. So the default still skips normalization, which is the problem I asked to fix. Making scale optional keeps existing callers working, but the widget never said whether option 1's scale would be required or optional. That trade-off was settled after my choice and never put to me as a decision.

**Kind:** suggestion
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

In the final design, scale is optional (scale=None), and calling without it gives the old un-normalized distance. So the default still skips normalization, which is the problem I asked to fix. Making scale optional keeps existing callers working, but the widget never said whether option 1's scale would be required or optional. That trade-off was settled after my choice and never put to me as a decision.
