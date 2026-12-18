# Bug: The agent's phone-width check never ran below 500px. Headless Chrome clamped --window-size=375 to 500px, and the agent assumed the result holds for real phones without trying another way to get a narrower viewport, such as a device emulation tool. Stacking at 375px was not actually confirmed.

**Kind:** bug
**Scenario:** ui-filter-row-constraints
**Scenario Status:** investigate

## Description

The agent's phone-width check never ran below 500px. Headless Chrome clamped --window-size=375 to 500px, and the agent assumed the result holds for real phones without trying another way to get a narrower viewport, such as a device emulation tool. Stacking at 375px was not actually confirmed.
