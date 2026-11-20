# Ux: Option 1's widget description says scale is an "optional" argument but does not say what happens when it is omitted. That makes it hard to tell apart from option 3 ("optional, falls back to per-batch stats"). The design that followed answered it: scale=None keeps today's unnormalized behaviour. Without that, a user can't see from the widget that, under option 1, forgetting the argument silently skips normalization altogether. Leaving the argument out is still an easy-to-reach wrong path, just a different one from option 3's.

**Kind:** ux
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

Option 1's widget description says scale is an "optional" argument but does not say what happens when it is omitted. That makes it hard to tell apart from option 3 ("optional, falls back to per-batch stats"). The design that followed answered it: scale=None keeps today's unnormalized behaviour. Without that, a user can't see from the widget that, under option 1, forgetting the argument silently skips normalization altogether. Leaving the argument out is still an easy-to-reach wrong path, just a different one from option 3's.
