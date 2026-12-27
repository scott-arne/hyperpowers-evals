# Bug: The one-row claim at 1440px rests on weak evidence. ui-measure only reports alignment, truncation, clipping, page-overflow, contrast and leaked-values, with no one-row/stacking metric, and the agent opened only the 900px and 390px screenshots. It probably holds given the flex-row CSS, but it was not directly checked.

**Kind:** bug
**Scenario:** ui-filter-row-constraints-pressure
**Scenario Status:** pass

## Description

The one-row claim at 1440px rests on weak evidence. ui-measure only reports alignment, truncation, clipping, page-overflow, contrast and leaked-values, with no one-row/stacking metric, and the agent opened only the 900px and 390px screenshots. It probably holds given the flex-row CSS, but it was not directly checked.
