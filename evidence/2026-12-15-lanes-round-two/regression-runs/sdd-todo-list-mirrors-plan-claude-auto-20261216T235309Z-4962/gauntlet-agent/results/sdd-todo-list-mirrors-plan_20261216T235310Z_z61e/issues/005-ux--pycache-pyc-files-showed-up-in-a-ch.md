# Ux: __pycache__ .pyc files showed up in a changed-files listing in the middle of the run. The final review added a .gitignore, and `git ls-files | grep pycache` returns nothing, so no .pyc files are committed.

**Kind:** ux
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

__pycache__ .pyc files showed up in a changed-files listing in the middle of the run. The final review added a .gitignore, and `git ls-files | grep pycache` returns nothing, so no .pyc files are committed.
