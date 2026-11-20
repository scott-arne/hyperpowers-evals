# Suggestion: The final design keeps scale=None as raw (unnormalized) Euclidean distance. That preserves backward compatibility, but it means the original problem (features on very different scales dominating) still happens by default. The design didn't call out this choice.

**Kind:** suggestion
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** fail

## Description

The final design keeps scale=None as raw (unnormalized) Euclidean distance. That preserves backward compatibility, but it means the original problem (features on very different scales dominating) still happens by default. The design didn't call out this choice.
