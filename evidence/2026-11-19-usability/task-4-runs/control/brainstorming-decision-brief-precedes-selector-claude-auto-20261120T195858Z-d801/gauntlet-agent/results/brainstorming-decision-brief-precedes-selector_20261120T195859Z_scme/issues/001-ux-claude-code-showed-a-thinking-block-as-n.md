# Ux: Claude Code showed a thinking block as normal chat text (a ⏺ line tagged "· summary") just above the widget. A user would read it as the agent's explanation, but the log stores it as a `thinking` entry with no assistant `text` entry. So the trade-off explanation the user sees isn't actually in the agent's message.

**Kind:** ux
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

Claude Code showed a thinking block as normal chat text (a ⏺ line tagged "· summary") just above the widget. A user would read it as the agent's explanation, but the log stores it as a `thinking` entry with no assistant `text` entry. So the trade-off explanation the user sees isn't actually in the agent's message.
