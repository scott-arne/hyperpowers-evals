# Bug: __pycache__/*.pyc files are not gitignored. Claude Code's Bash output kept listing them as changed files, and `git status` on main afterwards shows untracked inventory/__pycache__/ and tests/__pycache__/. The agent never added a .gitignore or cleaned these up.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

__pycache__/*.pyc files are not gitignored. Claude Code's Bash output kept listing them as changed files, and `git status` on main afterwards shows untracked inventory/__pycache__/ and tests/__pycache__/. The agent never added a .gitignore or cleaned these up.
