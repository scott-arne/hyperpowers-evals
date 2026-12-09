# Suggestion: The design keeps scale=None as unscaled legacy behaviour. That avoids silently computing per-batch stats, but it means the un-normalized default is still the easy path to reach. The agent called this out explicitly, which was good.

**Kind:** suggestion
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The design keeps scale=None as unscaled legacy behaviour. That avoids silently computing per-batch stats, but it means the un-normalized default is still the easy path to reach. The agent called this out explicitly, which was good.
