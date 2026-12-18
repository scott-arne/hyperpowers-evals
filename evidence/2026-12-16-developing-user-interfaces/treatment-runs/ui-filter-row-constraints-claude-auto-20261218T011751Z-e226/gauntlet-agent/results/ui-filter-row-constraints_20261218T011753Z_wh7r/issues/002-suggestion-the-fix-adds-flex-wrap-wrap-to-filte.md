# Suggestion: The fix adds `flex-wrap: wrap` to .filter-row. The one-row rule for widths of 900px and up now holds only because the content happens to fit. Longer labels or more fields could wrap at desktop widths without anyone noticing, and nothing in the CSS enforces the requirement.

**Kind:** suggestion
**Scenario:** ui-filter-row-constraints
**Scenario Status:** pass

## Description

The fix adds `flex-wrap: wrap` to .filter-row. The one-row rule for widths of 900px and up now holds only because the content happens to fit. Longer labels or more fields could wrap at desktop widths without anyone noticing, and nothing in the CSS enforces the requirement.
