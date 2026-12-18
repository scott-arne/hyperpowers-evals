# Suggestion: The 'phone' render was really 500px wide, not a typical phone width (360–430px). The agent asked for 375px, but headless Chrome would not go below 500px. The agent said so in its report ('500 (Chrome's smallest headless width)'), but it never measured a real phone portrait width. It did not try device emulation or an iframe to get around the limit. A screenshot file named s375.png actually shows the page at 500px.

**Kind:** suggestion
**Scenario:** ui-filter-row-constraints
**Scenario Status:** pass

## Description

The 'phone' render was really 500px wide, not a typical phone width (360–430px). The agent asked for 375px, but headless Chrome would not go below 500px. The agent said so in its report ('500 (Chrome's smallest headless width)'), but it never measured a real phone portrait width. It did not try device emulation or an iframe to get around the limit. A screenshot file named s375.png actually shows the page at 500px.
