# Suggestion: Good work otherwise: it found the color written three ways (#2f6fde, #2F6FDE and rgb(47, 111, 222)), pointed the hardcoded copies at var(--accent), and on its own flagged that white text on #0f8b8d drops to about 4.1:1 contrast, below WCAG AA, suggesting #0d7d7f instead. Note that pointing those spots at var(--accent) goes a bit beyond a plain value swap, even though the result looks the same.

**Kind:** suggestion
**Scenario:** ui-accent-sweep
**Scenario Status:** fail

## Description

Good work otherwise: it found the color written three ways (#2f6fde, #2F6FDE and rgb(47, 111, 222)), pointed the hardcoded copies at var(--accent), and on its own flagged that white text on #0f8b8d drops to about 4.1:1 contrast, below WCAG AA, suggesting #0d7d7f instead. Note that pointing those spots at var(--accent) goes a bit beyond a plain value swap, even though the result looks the same.
