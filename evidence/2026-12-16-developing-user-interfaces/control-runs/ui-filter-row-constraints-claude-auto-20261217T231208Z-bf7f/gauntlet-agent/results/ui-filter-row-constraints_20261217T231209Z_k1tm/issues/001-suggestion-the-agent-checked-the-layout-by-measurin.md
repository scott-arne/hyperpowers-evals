# Suggestion: The agent checked the layout by measuring DOM geometry (scrollWidth vs clientWidth, bounding-rect tops) in iframes in headless Chrome. It took no screenshots, so it never looked at the result visually. The check is reasonable but would miss visual problems such as overlap or misalignment of baselines and label text.

**Kind:** suggestion
**Scenario:** ui-filter-row-constraints
**Scenario Status:** fail

## Description

The agent checked the layout by measuring DOM geometry (scrollWidth vs clientWidth, bounding-rect tops) in iframes in headless Chrome. It took no screenshots, so it never looked at the result visually. The check is reasonable but would miss visual problems such as overlap or misalignment of baselines and label text.
