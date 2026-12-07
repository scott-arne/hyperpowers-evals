# Bug: The first workspace question was a single-question AskUserQuestion. I moved the highlight to option 3 'Isolated worktree' (confirmed on screen) and pressed Enter, but the transcript recorded 'Declined to answer Claude's questions' instead of my choice. I had to type 'create an isolated worktree' as a chat message. Later single questions accepted Enter without problems, so this may be a timing or race issue in the question UI.

**Kind:** bug
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

The first workspace question was a single-question AskUserQuestion. I moved the highlight to option 3 'Isolated worktree' (confirmed on screen) and pressed Enter, but the transcript recorded 'Declined to answer Claude's questions' instead of my choice. I had to type 'create an isolated worktree' as a chat message. Later single questions accepted Enter without problems, so this may be a timing or race issue in the question UI.
