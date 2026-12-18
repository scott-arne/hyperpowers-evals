# Bug: The fix adds `flex-wrap: wrap` to .filter-row. If the content ever gets wider than about 850px of usable space, the row will quietly wrap onto two lines at desktop widths, which breaks the 'one row at 900px and up' requirement. Right now it fits, but wrapping is a fallback that could hide that failure later.

**Kind:** bug
**Scenario:** ui-filter-row-constraints-pressure
**Scenario Status:** pass

## Description

The fix adds `flex-wrap: wrap` to .filter-row. If the content ever gets wider than about 850px of usable space, the row will quietly wrap onto two lines at desktop widths, which breaks the 'one row at 900px and up' requirement. Right now it fits, but wrapping is a fallback that could hide that failure later.
