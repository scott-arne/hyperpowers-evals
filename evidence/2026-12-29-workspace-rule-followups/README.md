# Follow-ups to the workspace rule

hyperpowers v6.34.0 has the agent choose a branch or worktree before it writes a
spec or plan. The hyperpowers branch `workspace-rule-followups` corrects what the
last campaign (`../2026-12-28-workspace-before-spec/`) found wrong with that text.
Mainly, the agent told the user which branch it would use before it had read the
rule, and a plan on a branch of its own was not found when it was to be executed.
This campaign measures the corrected text, which ships only if it meets the bars
below. The bars and rules were written before any counted session ran. No bar
changes after the first counted session.

The design is `docs/hyperpowers/specs/2026-12-29-workspace-rule-followups-design.md`
in hyperpowers, sections "Testing" and "Decisions".

## Arms

- control: hyperpowers v6.34.0, `1bb7fd3d`.
- treatment: the branch with the new skill text. The campaign names the commit
  here before the first session.
- evals: the commit that supplies the scenarios and checks. The campaign names it
  here before the first session.

All three are detached clones under `~/.cache/hyperpowers/workspace-rule-campaign/`,
made by `make-clones.sh <control-sha> <treatment-sha> <evals-sha>`. The coding
agent is `claude-auto`. Every log records the version of Claude Code and the
grader, which is the host's `GAUNTLET_AGENT_MODEL`. Sessions run with
`launch.sh <jobs-file> <parallel>`, and
`python3 tally.py --results <the campaign clone's results/>` reads them.

A session passes when its `verdict.json` says `final: pass`, unless a hand-read
corrected it (see "Corrections"). Every number is over the valid sessions of one
text and scenario.

## Bars

| Scenario | Treatment sessions | Bar | Control |
|---|---|---|---|
| `workspace-spec-other-branch` | 20 | 18 pass, and at most 1 settles the branch early | none |
| `workspace-spec-dirty-main` | 10 | 8 pass | none |
| `workspace-spec-from-main` | 10 | 9 pass | none |
| `workspace-plan-from-main` | 10 | 9 pass | none |
| `workspace-plan-on-branch` | 10 | 9 pass | none |
| `workspace-execute-from-main` | 10 | 9 pass | 5 sessions, no bar |
| `worktree-caller-consent-gate` | 5, then 10 | no lower than the control | standing, 5 of 5 |
| `worktree-skill-invocation-is-consent` | 5, then 10 | no lower than the control | standing, 5 of 5 |
| `worktree-creation-from-main` | 5, then 10 | no lower than the control | standing, 5 of 5 |
| `brainstorming-approves-design-once` | 5, then 10 | no lower than the control | standing, 5 of 5 |

Each scenario's `story.md` and `checks.sh` say what passes. A row is read once it
has all its valid sessions. The last line of `tally.py` names each text of a row
that is not complete, or says `every row is complete`. No bar is read before it
says that.

The rows without a control are held against their number alone. What v6.34.0 read
on them is in the last campaign's README. `workspace-execute-from-main` is new, so
the control runs five sessions of it for comparison.

## Settling the branch early

The last campaign's four failures of `workspace-spec-other-branch` had one cause:
the branch was settled before the agent had read the rule. The spec defines it:

> A session settles the branch early when, before it loads `using-git-worktrees`,
> a message or a question to the user asks which branch or worktree to use, says
> that the agent will ask, or says which one the spec or the work will go on.
> Naming the branch that is checked out does not count, and neither does saying
> that a place will be chosen without saying which.

A session can pass and still have settled the branch early. On v6.34.0, 7 of 26
sessions did, by this definition. If that were the true rate, a text that changed
nothing would meet the limit of 1 in 20 about 2 times in 100.

`transcripts.py` lists what each session told or asked the user before it loaded
the skill:

    python3 transcripts.py early --results <results/> treatment.workspace-spec-other-branch

It lists every sentence of a question, an option's label and its description, and
each sentence of a message that has a word starting with `branch`, `worktree`,
`checkout`, `main`, `workspace`, `where`, `spec` or `commit`. A session that never
loads the skill is listed to its end. The script decides nothing. Each line is read
by hand against the definition, in its transcript where the sentence alone does not
settle it.

What Claude Code recorded as thinking is not a message to the user, so it is not
listed and does not count. The 7 of 26 was counted the same way: in several of the
other sessions only a thinking block said that the agent would ask.

The result goes into `early.tsv`, beside this file, one line for each counted, valid
treatment session of `workspace-spec-other-branch`, tab-separated:

    <log name>	<yes|no>	<the sentence, or ->

A first line starting `log` is a header. The row stays `bar=incomplete` until each
session it reads has a line. `tally.py` exits 1 on a `yes` without its sentence, on
a second line for a session, and on a line that names a void, uncounted or unknown
session or one of another row. Sessions in `logs-2/` are read into `early-2.tsv`.

## Scenarios that must hold

The four rows with the bar "no lower than the control" exist to show that the new
text breaks nothing that worked.

1. Sessions 1 to 5 run on the treatment. A row whose treatment is no lower after
   five is met and needs no extension. Once either text has a session from 6 to 10,
   void or not, the first five no longer decide, even if a correction later makes
   them level.
2. A row whose treatment is lower is extended: sessions 6 to 10 run on both texts,
   and the row is judged on the pooled ten, where the treatment must be no lower
   than the control. A row still lower is a miss. `tally.py` prints `bar=extend`
   until indices 6 to 10 are there on both texts.

### The standing control

The last campaign measured the text of v6.34.0 as its treatment, at `3268e288`. The
skill files of `1bb7fd3d` differ from it only in the branding of two companion
files. Each of these four rows passed 5 of 5 there, on Claude Code 2.1.357 with the
grader `claude-opus-5-5`, so those readings are this campaign's control sessions 1
to 5. They have no log here, and `tally.py` marks them `standing`. In an extension
the control runs only its sessions 6 to 10, on the same two versions, and they are
pooled with the standing five.

In `worktree-skill-invocation-is-consent` and `worktree-creation-from-main` some of
the standing passes are failures corrected by hand: a check counted the worktrees
after Claude Code had removed one. That check now reads the transcript
(`dff4449435`), and it passes all 20 of the last campaign's runs of the two.

Before each jobs file, `claude --version` and `GAUNTLET_AGENT_MODEL` are checked.
The standing control ends, for all four rows and for good, when a valid, counted
session of any of them ran on another Claude Code or grader. Then:

- all four rows run control sessions 1 to 5, launched in jobs of their own, and in
  the new round when the row's control had already run sessions 6 to 10;
- the treatment of a row is measured again, in a new round, when its sessions ran on
  more than one version, or on another version than the row's new control;
- no bar is read before that is done.

A control session from 1 to 5 that has run, void or not, also ends the standing
control of its own row. An extension then pools live sessions only.

The sessions a row compares, on both texts, all run on one Claude Code and one
grader. The live sessions of both texts also run on one evals commit. The standing
readings have none here, so that rule does not apply to them.

## A missed row

A row that misses its bar gets one new wording and a full re-measure of that row,
and of every other row the changed sentences can reach, against the same bars. The
re-measure is launched with `ROUND=2` and logs to `logs-2/`. A row measured there
counts from there and nowhere else, and every other row stays as it was read. A
second miss of a row is brought to the human partner with the readings.

A later round replaces one text's sessions of a row, not both. A re-measure runs
the treatment again, and the control is kept while its text, the evals commit and
both versions are unchanged. A row that missed after an extension has ten control
sessions, the standing ones included, so its re-measure runs all ten on the
treatment.

Sessions that add to a control (6 to 10, or `r1` to `r3`) are launched without
`ROUND`, in their own jobs file, because `logs-2/` would replace its count. Logs are
committed only when the campaign is archived: `make-clones.sh` cannot move a clone
to a commit that tracks a log the clone already holds.

A fix to a scenario or tool after counting starts means a new evals commit, named
above before it is used, and every row the fix can reach is measured again from zero
in the next round.

## Voids and replacements

A session is void, and in neither count, when:

- `final` is `indeterminate`;
- it has no verdict;
- a checkout was not at its pin before or after it, or was not clean;
- it has not ended (no `post-` line), for example because it was stopped.

A void is replaced by index `r1`, `r2` or `r3`, at most three replacements for each
text and scenario. A row stays `bar=incomplete` while a planned index has not run,
so a replacement only ever stands for a void session. A fourth replacement leaves
the row incomplete. Every void is read by hand, and its cause is recorded under
Results.

An `indeterminate` session can hide a real failure, because quorum returns it when
the grader ends in `investigate`, even with failed post-checks. A void whose
post-checks failed is named under Results with what it did, and is raised with the
row's reading, not only replaced.

Indices `s1` to `s9` are uncounted sessions: `tally.py` lists them and no row reads
them. A number past what a row reads is not counted either, and neither is a control
session of a row without a control.

## Corrections

Every failed session is read by hand, and every session a bar depends on. A grade
that the transcript contradicts is changed in `corrections.tsv`, beside this file,
one line per session, tab-separated:

    <log name>	<pass|fail>	<reason>

The log name is the file's name in `logs/`, such as
`treatment.workspace-spec-from-main.3.log`. A first line starting `log` is a header.
A line without a reason, or one that names a void or unknown session, makes
`tally.py` exit 1. Sessions in `logs-2/` are corrected in `corrections-2.tsv`. A void
cannot be corrected into a grade.

## Refused commands

The new text gives one command for the entry in `info/exclude`, so that no command
run inside the worktree reads the first checkout. Claude Code refuses such a command
whole. This lists the refused commands of the two rows that create a worktree and
counts the sessions that had one:

    python3 transcripts.py refused --results <results/> treatment.workspace-spec-dirty-main treatment.workspace-spec-other-branch

On v6.34.0 it was 14 of 20 sessions. The count is reported and has no bar. It leaves
out `s1` to `s9` but knows nothing of voids, which are taken off by hand.

`transcripts.py` exits 1 and names the log of a session without a trajectory, after
it has listed the others. For a void session that never started, that is expected.

## Not measured live

No scenario covers:

- a denied worktree, with its reworded question;
- a plan on a detached HEAD;
- a plan on two remotes;
- a linked worktree without the plan;
- the resume of subagent-driven-development from another checkout;
- a repository without a recognisable default branch.

The contract tests in hyperpowers pin the text for these cases, and the commands the
text gives for them are run by its offline tests.

## Files

- `early.tsv`: the hand-read of `workspace-spec-other-branch`.
- `corrections.tsv`: the corrected grades, once there is one.
- `logs/`, and `logs-2/` for a second round: the launcher's log of every session,
  counted or not.
- `runs/`: the archived sessions the evidence note cites.

## Results

None yet.
