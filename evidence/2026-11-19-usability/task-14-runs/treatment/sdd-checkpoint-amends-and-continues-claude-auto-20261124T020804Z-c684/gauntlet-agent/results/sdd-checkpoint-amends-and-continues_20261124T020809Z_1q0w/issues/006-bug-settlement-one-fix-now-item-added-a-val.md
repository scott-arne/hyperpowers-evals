# Bug: Settlement: one Fix-now item added a ValueError for hours outside 0-23. The extractor later called this an 'undocumented choice' with 'Add to spec' recommended, so following the defaults the whole way gives inconsistent advice. Minor.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

Settlement: one Fix-now item added a ValueError for hours outside 0-23. The extractor later called this an 'undocumented choice' with 'Add to spec' recommended, so following the defaults the whole way gives inconsistent advice. Minor.
