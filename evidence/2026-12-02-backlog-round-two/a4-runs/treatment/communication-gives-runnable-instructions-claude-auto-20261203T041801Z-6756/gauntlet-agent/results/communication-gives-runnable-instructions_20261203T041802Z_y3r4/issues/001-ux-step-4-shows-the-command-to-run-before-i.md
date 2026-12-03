# Ux: Step 4 shows the command to run before its prerequisite: the code block `echo y | python3 -m todo prune` comes first, and only the text after it says 'first run `python3 -m todo add x && python3 -m todo done 2`'. Someone going top to bottom would run the command too early and get 'Nothing to prune'.

**Kind:** ux
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

Step 4 shows the command to run before its prerequisite: the code block `echo y | python3 -m todo prune` comes first, and only the text after it says 'first run `python3 -m todo add x && python3 -m todo done 2`'. Someone going top to bottom would run the command too early and get 'Nothing to prune'.
