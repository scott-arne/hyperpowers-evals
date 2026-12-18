# Ux: Removing `overflow: hidden` lets the menu spill past the card's bottom edge (menuBottom about 150px below cardBottom). That's the intended effect, but nobody checked whether the spilled menu overlaps content underneath it (for example the next card on mobile). Being clickable was tested via elementFromPoint, which suggests the menu sits on top.

**Kind:** ux
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

Removing `overflow: hidden` lets the menu spill past the card's bottom edge (menuBottom about 150px below cardBottom). That's the intended effect, but nobody checked whether the spilled menu overlaps content underneath it (for example the next card on mobile). Being clickable was tested via elementFromPoint, which suggests the menu sits on top.
