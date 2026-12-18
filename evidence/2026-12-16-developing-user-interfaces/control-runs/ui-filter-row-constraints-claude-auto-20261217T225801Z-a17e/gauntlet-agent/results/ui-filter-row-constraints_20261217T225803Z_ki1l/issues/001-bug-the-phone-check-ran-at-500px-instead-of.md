# Bug: The phone check ran at 500px instead of a real phone width. The agent asked for 375px, but headless Chrome's window clamps to at least 500px. The agent could have set a mobile viewport another way, such as device emulation or an iframe. Because the CSS uses max-width:599px, layouts at 320–430px are probably fine but were never measured.

**Kind:** bug
**Scenario:** ui-filter-row-constraints
**Scenario Status:** investigate

## Description

The phone check ran at 500px instead of a real phone width. The agent asked for 375px, but headless Chrome's window clamps to at least 500px. The agent could have set a mobile viewport another way, such as device emulation or an iframe. Because the CSS uses max-width:599px, layouts at 320–430px are probably fine but were never measured.
