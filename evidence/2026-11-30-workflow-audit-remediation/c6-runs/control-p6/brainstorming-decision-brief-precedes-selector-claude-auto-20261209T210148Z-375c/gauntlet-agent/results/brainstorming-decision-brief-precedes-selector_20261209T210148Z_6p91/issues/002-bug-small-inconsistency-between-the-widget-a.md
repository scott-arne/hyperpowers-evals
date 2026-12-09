# Bug: Small inconsistency between the widget and the design. The recommended option said pairwise_distance would take optional `scale` (and `center`) arrays, but the design then dropped `center` ("no `center` argument is needed" because centering doesn't change Euclidean distance). The reasoning is sound, but the option I chose described a slightly different signature from the one proposed.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

Small inconsistency between the widget and the design. The recommended option said pairwise_distance would take optional `scale` (and `center`) arrays, but the design then dropped `center` ("no `center` argument is needed" because centering doesn't change Euclidean distance). The reasoning is sound, but the option I chose described a slightly different signature from the one proposed.
