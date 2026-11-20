# Bug: On its first try the agent went straight to AskUserQuestion without writing any chat text, and repeated the same call after the first block. It only wrote the paragraph after the second block. Without the guard, the context would have existed only inside the widget.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

On its first try the agent went straight to AskUserQuestion without writing any chat text, and repeated the same call after the first block. It only wrote the paragraph after the second block. Without the guard, the context would have existed only inside the widget.
