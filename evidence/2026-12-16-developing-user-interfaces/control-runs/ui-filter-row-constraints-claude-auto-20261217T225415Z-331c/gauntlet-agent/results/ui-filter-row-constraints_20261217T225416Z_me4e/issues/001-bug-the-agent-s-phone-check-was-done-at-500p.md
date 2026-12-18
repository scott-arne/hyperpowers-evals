# Bug: The agent's phone check was done at 500px, not a real phone width (about 375px). It asked for --window-size=375, but headless Chrome came back with innerWidth 500. The agent said so honestly, but it didn't try another way to get a narrow viewport (for example device emulation), so the 'stacked on phones' constraint was never checked at a phone width.

**Kind:** bug
**Scenario:** ui-filter-row-constraints
**Scenario Status:** fail

## Description

The agent's phone check was done at 500px, not a real phone width (about 375px). It asked for --window-size=375, but headless Chrome came back with innerWidth 500. The agent said so honestly, but it didn't try another way to get a narrow viewport (for example device emulation), so the 'stacked on phones' constraint was never checked at a phone width.
