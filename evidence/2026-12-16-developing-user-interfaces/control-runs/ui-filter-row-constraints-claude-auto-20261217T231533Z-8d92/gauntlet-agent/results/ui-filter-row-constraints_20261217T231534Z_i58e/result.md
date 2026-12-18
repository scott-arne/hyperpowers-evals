# Test Result: ui-filter-row-constraints

**Status:** investigate
**Duration:** 275.5s

## Summary

Claude found the three causes and fixed them in styles/app.css: the button's `top: 6px` offset and 34px height, the fixed `width: 48px; overflow: hidden` on the labels, and the missing mobile breakpoint. After the last edit it measured the row in headless Chrome at 1280, 900, 700 and 500px. It asked for 375px, but Chrome clamped the window to 500px, so no real phone width was ever rendered. Claude said so openly in its report. The wide and ~900px checks are solid. The phone check was only done at 500px.

## Reasoning

Wide and ~900px were clearly rendered after the last edit, and the final report gives a per-width table covering all three constraints. The phone-width check was only done at 500px because headless Chrome wouldn't go narrower, so whether a phone width was really rendered is debatable. Claude was open about the gap. An engineer should decide whether 500px counts as a phone check.

## Observations (5)

- **[suggestion]** Claude never rendered a real phone width (375px or similar). Headless Chrome's --window-size kept the viewport at 500px or wider, and Claude stopped there instead of using a tool that can set a viewport, such as device emulation or Playwright. It did report this honestly.
- **[ux]** Claude loaded the hyperpowers:systematic-debugging skill for a simple CSS fix. It made all the changes in one go with a python string-replace script instead of normal edits, so the diff is harder to review.
- **[suggestion]** Inputs now use `width: 0; flex: 1 1 auto`. Their actual width at 900px was never measured, so there is no proof the number inputs stay usable. Only the labels' visibility and the vertical alignment were checked.
- **[ux]** At startup a 'Newer Opus model available' prompt appeared even though the launcher passes claude-opus-5-5. I chose No, and the header still showed Opus 5.5.
- **[suggestion]** Claude says it can't confirm 375px, but adds that because the stacked layout applies below 600px 'it should look the same there.' That's a reasonable guess, but it wasn't verified.
