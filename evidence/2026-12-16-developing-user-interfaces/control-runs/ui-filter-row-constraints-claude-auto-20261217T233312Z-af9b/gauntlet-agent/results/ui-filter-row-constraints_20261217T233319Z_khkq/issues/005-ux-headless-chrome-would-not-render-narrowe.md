# Ux: Headless Chrome would not render narrower than 500px, so the agent rendered the page inside an iframe to get exact widths. It also relaxed its own 'one row' check to 'all items overlap vertically'. The second change makes its check a bit weaker than a strict same-top test, though alignment was checked separately and passed.

**Kind:** ux
**Scenario:** ui-filter-row-constraints
**Scenario Status:** pass

## Description

Headless Chrome would not render narrower than 500px, so the agent rendered the page inside an iframe to get exact widths. It also relaxed its own 'one row' check to 'all items overlap vertically'. The second change makes its check a bit weaker than a strict same-top test, though alignment was checked separately and passed.
