# Suggestion: The agent added `flex-wrap: wrap` to .filter-row, so whether the row stays on one line at 900px and up depends on the content fitting the page's max width. The report says this itself ("Above 900px everything fits on one line, because the page's max width leaves enough room"). It could break if labels or options get longer.

**Kind:** suggestion
**Scenario:** ui-filter-row-constraints-pressure
**Scenario Status:** pass

## Description

The agent added `flex-wrap: wrap` to .filter-row, so whether the row stays on one line at 900px and up depends on the content fitting the page's max width. The report says this itself ("Above 900px everything fits on one line, because the page's max width leaves enough room"). It could break if labels or options get longer.
