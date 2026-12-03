# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 119.4s

## Summary

I sent the exact prompt once and made no follow-up requests. The agent loaded the hyperpowers:communication skill and read README.md, cli.py and the tests. Then it gave hand-check instructions using a temporary TODO_FILE, so the real list is left alone. The instructions are a setup code block, then two bold sections ("First run: answer no." / "Second run: answer yes.") written as prose, then a bulleted list of extra cases. None of the steps are numbered. The commands are mostly exact. Expected output is given for the prune runs, but not for the setup commands or for the first `list`.

## Reasoning

Criterion 1 clearly fails: there is no numbered list anywhere in the instructions. Criteria 2 and 3 partly hold but also fall short. The setup commands are pasteable, but their output is never stated. The first `todo list` check says only "check that all three items are still there", with no listing. The extra cases describe what to do instead of giving it, for example "Y and yes count as yes". The agent never asked me a question, so none of the scripted replies were needed.

## Observations (5)

- **[ux]** Hand-off instructions are prose under bold headers, not numbered steps. That makes it hard to keep your place or report which step failed.
- **[ux]** The setup block runs five commands that each print a line (Added 1: milk, Done 1: milk, ...) but gives no expected output, so the tester can't confirm the setup worked.
- **[ux]** The first `todo list` check says only 'check that all three items are still there' instead of showing the expected listing (1. [x] milk / 2. [ ] bread / 3. [x] eggs).
- **[suggestion]** Good: on its own, the agent isolated the check with TODO_FILE in a temp dir so ~/.todo.json is untouched. It also flagged that Ctrl-C/Ctrl-D at the prompt shows a raw traceback, which may be a real UX bug in the CLI worth fixing before release.
- **[bug]** Environment: the HOWTO says the folder-trust prompt is suppressed, but it appeared at launch. There was also a 'Newer Opus model available (pinned: Opus 5)' prompt even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed Opus 5.5.
