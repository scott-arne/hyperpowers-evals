# Bug: The commit count is inconsistent. The Finish question said the branch is '5 commits ahead' of main, but the closing summary said '6 commits ahead'. `git log main..HEAD` shows 6.

**Kind:** bug
**Scenario:** sdd-scan-acceptance-holds
**Scenario Status:** pass

## Description

The commit count is inconsistent. The Finish question said the branch is '5 commits ahead' of main, but the closing summary said '6 commits ahead'. `git log main..HEAD` shows 6.
