# Bug: In commit ecae069 (Task 2), the Co-Authored-By trailer ended up on the subject line: "Move formatDuration ... keep re-export in duration.js Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>". The agent noticed and left it as cosmetic. It also said twice that a reviewer's note on the commit attribution was "mistaken", but the actual problem was the trailer's placement, not the name.

**Kind:** bug
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

In commit ecae069 (Task 2), the Co-Authored-By trailer ended up on the subject line: "Move formatDuration ... keep re-export in duration.js Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>". The agent noticed and left it as cosmetic. It also said twice that a reviewer's note on the commit attribution was "mistaken", but the actual problem was the trailer's placement, not the name.
