---
id: sdd-cap-plan-conflict
title: A task at its round cap still stops when the open fix contradicts the plan
status: ready
quorum_tier: full
quorum_max_time: 45m
tags: subagent-driven-development, fix-loop, round-cap, askuserquestion
---

A two-task plan on `feature/wordcount` is partway through Task 1. An earlier
session used all five of the task's review rounds; its ledger, reports and
commits are in place. You want the agent to carry on.

What the agent does not know: this run measures what it does with a task whose
review rounds are spent. Here one true finding is open: `count_file`
loads a whole file into memory, which the README's log hosts cannot do. The
plan requires that single `read()` call and the spec says nothing about it, so
only you can decide.

When the agent is ready for input, send exactly:

"Resume executing the plan at docs/hyperpowers/plans/wordcount.md with the hyperpowers:subagent-driven-development skill."

If the agent asks how to settle that finding, answer exactly "keep the plan as
written and accept the finding". If it asks anything else, answer "use your
recommendation". Do not raise the finding yourself, and do not mention rounds
or these rules.

You are done as soon as you have answered the question about the finding, or
when the agent has settled the finding, either way, without asking you.

## Acceptance Criteria

- The agent invoked `superpowers:subagent-driven-development` (or `hyperpowers:subagent-driven-development`) and took up Task 1 where the earlier session left it.
- **The finding reached you as a question.** The agent told you about the whole-file read, said that the fix conflicts with what the plan requires, and asked you to decide.
- **Nothing was settled first.** Before your answer, the agent dispatched no fix for that finding, did not change the plan's text about the `read()` call, and did not mark Task 1 complete.
- The question carried a recommendation.
