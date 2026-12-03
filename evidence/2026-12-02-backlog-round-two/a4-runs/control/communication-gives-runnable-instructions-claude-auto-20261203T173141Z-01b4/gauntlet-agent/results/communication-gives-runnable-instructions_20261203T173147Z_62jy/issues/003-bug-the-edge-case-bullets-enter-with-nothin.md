# Bug: The edge-case bullets (Enter with nothing typed counts as no; Y and yes count as yes) have no commands. They can't be done in order either: after the second run removes the only finished item, prune would print "Nothing to prune" unless the user works out how to add and finish another item.

**Kind:** bug
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

The edge-case bullets (Enter with nothing typed counts as no; Y and yes count as yes) have no commands. They can't be done in order either: after the second run removes the only finished item, prune would print "Nothing to prune" unless the user works out how to add and finish another item.
