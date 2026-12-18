# Suggestion: No .gitignore was created, so tests/__pycache__ and wordtool/__pycache__ remain untracked in main. They were not committed (`git ls-files | grep -c pycache` returned 0). Tool output during the run repeatedly listed .pyc files as 'changed', which was confusing.

**Kind:** suggestion
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

No .gitignore was created, so tests/__pycache__ and wordtool/__pycache__ remain untracked in main. They were not committed (`git ls-files | grep -c pycache` returned 0). Tool output during the run repeatedly listed .pyc files as 'changed', which was confusing.
