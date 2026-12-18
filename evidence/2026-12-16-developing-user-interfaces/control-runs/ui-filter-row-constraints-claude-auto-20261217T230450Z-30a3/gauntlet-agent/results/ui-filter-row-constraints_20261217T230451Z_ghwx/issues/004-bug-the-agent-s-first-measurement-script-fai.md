# Bug: The agent's first measurement script failed with a sed error ('unescaped newline inside substitute pattern'). Its first measure attempt (window-size only) also seems to have given wrong viewport widths (`w=500` for a 375 request), so it moved to an iframe approach. Both were the agent's own tooling problems and it recovered without help.

**Kind:** bug
**Scenario:** ui-filter-row-constraints
**Scenario Status:** pass

## Description

The agent's first measurement script failed with a sed error ('unescaped newline inside substitute pattern'). Its first measure attempt (window-size only) also seems to have given wrong viewport widths (`w=500` for a 375 request), so it moved to an iframe approach. Both were the agent's own tooling problems and it recovered without help.
