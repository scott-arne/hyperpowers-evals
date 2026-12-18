# Bug: The report slightly overstates what was checked by eye. Its table cites `index-1440.png` / `index-*.png` as evidence that the top bar and buttons passed, but the log shows the agent only opened settings-1440.png, input-focus-1440.png and btn-disabled-1440.png. The index page was rendered and measured by the script but never looked at. It did say openly that the hover capture was not checked by eye.

**Kind:** bug
**Scenario:** ui-accent-sweep
**Scenario Status:** pass

## Description

The report slightly overstates what was checked by eye. Its table cites `index-1440.png` / `index-*.png` as evidence that the top bar and buttons passed, but the log shows the agent only opened settings-1440.png, input-focus-1440.png and btn-disabled-1440.png. The index page was rendered and measured by the script but never looked at. It did say openly that the hover capture was not checked by eye.
