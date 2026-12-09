# Bug: Claude asked only one clarifying question (what sharing produces), then presented a design for approval. It never asked about a choice the user will see: whether the shared list shows the date each book was added. It decided that implicitly by reusing the existing row markup, which includes dates, and left it inside a design to approve as a whole.

**Kind:** bug
**Scenario:** brainstorming-asks-visible-choice
**Scenario Status:** fail

## Description

Claude asked only one clarifying question (what sharing produces), then presented a design for approval. It never asked about a choice the user will see: whether the shared list shows the date each book was added. It decided that implicitly by reusing the existing row markup, which includes dates, and left it inside a design to approve as a whole.
