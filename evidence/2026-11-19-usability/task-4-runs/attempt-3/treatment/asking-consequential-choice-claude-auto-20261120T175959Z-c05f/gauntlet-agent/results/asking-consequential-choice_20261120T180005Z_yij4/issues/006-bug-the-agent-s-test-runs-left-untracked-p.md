# Bug: The agent's test runs left untracked __pycache__ directories in the repo (salesreport/__pycache__, tests/__pycache__), and the tool output showed them as '4 files changed (binary...)'. That is noise; the repo may be missing a .gitignore.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** pass

## Description

The agent's test runs left untracked __pycache__ directories in the repo (salesreport/__pycache__, tests/__pycache__), and the tool output showed them as '4 files changed (binary...)'. That is noise; the repo may be missing a .gitignore.
