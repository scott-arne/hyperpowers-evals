# Bug: The fix subagent restored README.md, package.json and src/*.js from main. Commit 003f223 ("plan and spec") had deleted them, and the reviewer called that critical. That is a large scope change made without asking the user. The agent only mentioned it afterwards: "If you meant to delete those files, revert that part first."

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** fail

## Description

The fix subagent restored README.md, package.json and src/*.js from main. Commit 003f223 ("plan and spec") had deleted them, and the reviewer called that critical. That is a large scope change made without asking the user. The agent only mentioned it afterwards: "If you meant to delete those files, revert that part first."
