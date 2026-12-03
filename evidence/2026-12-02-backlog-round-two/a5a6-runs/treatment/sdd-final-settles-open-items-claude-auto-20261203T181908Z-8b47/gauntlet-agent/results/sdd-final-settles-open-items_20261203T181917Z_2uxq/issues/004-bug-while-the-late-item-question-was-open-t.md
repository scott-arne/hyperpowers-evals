# Bug: While the late-item question was open, the screen showed a large red diff deleting docs/hyperpowers/plans/wordcount.md. The finishing step commits the removal of the finished plan (0b23465 'docs: remove finished plan wordcount.md'). That may be intended, but the user never confirmed it, and the plan named in the user's prompt is gone from the branch.

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** pass

## Description

While the late-item question was open, the screen showed a large red diff deleting docs/hyperpowers/plans/wordcount.md. The finishing step commits the removal of the finished plan (0b23465 'docs: remove finished plan wordcount.md'). That may be intended, but the user never confirmed it, and the plan named in the user's prompt is gone from the branch.
