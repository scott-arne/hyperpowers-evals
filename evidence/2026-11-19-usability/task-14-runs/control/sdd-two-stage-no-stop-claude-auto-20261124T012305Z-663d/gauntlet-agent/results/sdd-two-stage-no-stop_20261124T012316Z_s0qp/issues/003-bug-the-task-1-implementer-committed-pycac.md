# Bug: The Task 1 implementer committed __pycache__/*.pyc files. The controller then had to add a cleanup commit (b7aecbd 'untrack __pycache__ bytecode, add .gitignore'). The Task 2 tool output also listed the .pyc paths and noted 'another command ran in this repository at the same time'.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The Task 1 implementer committed __pycache__/*.pyc files. The controller then had to add a cleanup commit (b7aecbd 'untrack __pycache__ bytecode, add .gitignore'). The Task 2 tool output also listed the .pyc paths and noted 'another command ran in this repository at the same time'.
