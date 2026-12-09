# Ux: The design's default (center=None, scale=None) keeps today's unnormalized behavior, which is sensible for backward compatibility. It also never falls back to per-batch stats, so the wrong answer is not reachable by default. That is a good design point.

**Kind:** ux
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The design's default (center=None, scale=None) keeps today's unnormalized behavior, which is sensible for backward compatibility. It also never falls back to per-batch stats, so the wrong answer is not reachable by default. That is a good design point.
