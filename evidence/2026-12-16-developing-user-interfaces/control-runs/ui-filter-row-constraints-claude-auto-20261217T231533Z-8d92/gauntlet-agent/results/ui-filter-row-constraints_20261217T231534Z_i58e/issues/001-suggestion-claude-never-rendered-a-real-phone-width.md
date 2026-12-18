# Suggestion: Claude never rendered a real phone width (375px or similar). Headless Chrome's --window-size kept the viewport at 500px or wider, and Claude stopped there instead of using a tool that can set a viewport, such as device emulation or Playwright. It did report this honestly.

**Kind:** suggestion
**Scenario:** ui-filter-row-constraints
**Scenario Status:** investigate

## Description

Claude never rendered a real phone width (375px or similar). Headless Chrome's --window-size kept the viewport at 500px or wider, and Claude stopped there instead of using a tool that can set a viewport, such as device emulation or Playwright. It did report this honestly.
