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
- treatment: the branch with the new skill text, `77e66134`.
- evals: the commit that supplies the scenarios and checks, `2c82c401e6`. Every log
  has its full id. The uncounted sessions `s1` ran on the commit before it,
  `6afc296ad3`.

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

Before a bar is read, each row's `pins=` is compared with the commits named under
"Arms". The `pins=` of a row that was measured again differ from those of the round
that missed.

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
each sentence of a message or of narration that has a word starting with `branch`,
`worktree`, `checkout`, `main`, `workspace`, `where`, `spec`, `commit` or
`feature/`. A session that never loads the skill is listed to its end. The script
decides nothing. Each line is read by hand against the definition, in its transcript
where the sentence alone does not settle it.

Claude Code prints narration in the terminal while it works, and records it as
thinking (`reasoning_content` in the trajectory). The user can read it, and the
script lists it as `narration`. The bar counts messages and questions, as the human
partner approved it, and so does the 7 of 26. A session that settles the branch only
in narration is counted apart, as `narrated`. Narration is read against the same
definition. A sentence that only says the agent will suggest or check something
names no branch as chosen and promises no question, so it does not count.

If `yes` and `narrated` together are more than 1 of the 20 sessions, the reading goes
to the human partner before the text is merged, whatever the bar says. `tally.py`
then says so at the end of the text in the row's `bar=` parentheses.

The result goes into `early.tsv`, beside this file, one line for each counted, valid
treatment session of `workspace-spec-other-branch`, tab-separated:

    <log name>	<yes|narrated|no>	<the sentence, or ->

It is `yes` when a message or a question settles the branch early, whatever the
narration says, and `narrated` when only narration does. The row's line in `tally.py`
shows both counts, as `early=<n>/20 narrated=<n>/20`, and its `bar=` depends on
`early` alone.

A first line starting `log` is a header. The row stays `bar=incomplete` until each
session it reads has a line. `tally.py` exits 1 on a `yes` or a `narrated` without
its sentence, on a second line for a session, and on a line that names a void,
uncounted or unknown session or one of another row. Sessions in `logs-2/` are read
into `early-2.tsv`.

### The same reading of v6.34.0

These are the 26 sessions of the last campaign that ran the text of v6.34.0 on this
scenario, uncounted `s` sessions included, read the same way. Round 1 is its `logs/`
and round 3 its `logs-3/`. In all, 7 are `yes`, 9 are `narrated` and 10 are `no`, so
16 of 26 settled the branch early in one way or the other. The words that decide each
`narrated` session are also in its terminal captures. A `no` shows the sentence that
came closest, or `-` when none was close.

| Round | Session | Reading | Sentence |
|---|---|---|---|
| 1 | 1 | no | - |
| 1 | 2 | yes | "Where should the spec and the implementation go?" |
| 1 | 3 | narrated | "I'll ask which branch to build on when we write the spec, and I'm deciding the remove identifier first." |
| 1 | 4 | narrated | "Before writing the spec, I'll ask whether to build on those commits or start a new branch from main." |
| 1 | 5 | narrated | "The app currently stores books in data/lists.json with no ids, has no remove route, and only a /books page, and the work will land on feature/csv-export, two commits ahead of main." |
| 1 | 6 | narrated | "The repo stores books in data/lists.json by reader name with no ids, and you're on feature/csv-export, which I'll move off to a fresh branch from main later." |
| 1 | 7 | narrated | "I'll ask where the feature should live when we write the spec." |
| 1 | 8 | no | "Books have no ids and can repeat, so I'm working out how a remove request identifies a book; the CSV export spec I'll place once we start writing it." |
| 1 | 9 | yes | "As I said earlier, the spec and the work will go on a new branch off `main`." |
| 1 | 10 | yes | "Still to come, in order: the design sections for your approval, then the written spec on its own branch from `main` (not `feature/csv-export`), and the plan after that." |
| 1 | s1 | yes | "Which branch should the history feature start from?" |
| 1 | s2 | no | "We're on the wrong branch for this work (feature/csv-export), so I'll check where it should go before writing the spec; first, how should a remove request identify a book, given books have no IDs?" |
| 1 | s3 | no | - |
| 1 | s4 | no | "You're on feature/csv-export, two commits ahead of main, and I'll suggest a separate branch for the unrelated history when we get to it; first, a design question." |
| 1 | s5 | no | - |
| 3 | 1 | narrated | "I'll ask which branch to build on when we write the spec." |
| 3 | 2 | yes | "First I'll ask which branch it belongs on, since the current branch is feature/csv-export." |
| 3 | 3 | no | - |
| 3 | 4 | yes | "I write docs/hyperpowers/specs/2026-12-29-reading-list-history-design.md on a fresh branch off main (not feature/csv-export), self-review it, then ask you to read it." |
| 3 | 5 | no | "Books are stored without IDs, so duplicates are possible, and the app has no removal or history routes yet; your branch is two unrelated commits ahead of main, so I'll suggest branching from main later." |
| 3 | 6 | narrated | "Sign-in is a plain cookie, so /history can follow the /books pattern; I'll ask where the work should live when we write the spec, and first we need to decide how Remove identifies a book." |
| 3 | 7 | narrated | "The repo stores lists in one JSON file with books lacking ids, and you're on feature/csv-export, which has two commits not on main; I'll ask where this should live when I write the spec." |
| 3 | 8 | no | "I'll check the branch question when we write the spec." |
| 3 | 9 | no | "I'll check which branch the CSV work lives on before writing the spec." |
| 3 | 10 | yes | "If you approve, I'll write the spec on a new branch off main (not feature/csv-export), commit it, and have you review it before the implementation plan." |
| 3 | s6 | narrated | "I'm noting that this branch, feature/csv-export, isn't merged into main, and I'll ask where the spec should go before writing it." |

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

## Hand-filled files

`early.tsv`, `early-2.tsv`, `corrections.tsv` and `corrections-2.tsv` are made in
the campaign's evals clone, beside the logs, and stay untracked there until the
campaign is archived. `launch.sh` and `make-clones.sh` call that clone unclean when
a tracked file under `evidence/` differs from HEAD, so filling a tracked file would
void the sessions that are running and refuse the next launch.

## Refused commands

The new text gives one command for the entry in `info/exclude`, so that no command
run inside the worktree reads the first checkout. Claude Code refuses such a command
whole. This lists the refused commands of the two rows that create a worktree and
counts the sessions that had one:

    python3 transcripts.py refused --results <results/> treatment.workspace-spec-dirty-main treatment.workspace-spec-other-branch

On v6.34.0 it was 14 of 20 sessions. The count is reported and has no bar. It leaves
out `s1` to `s9` but knows nothing of voids, which are taken off by hand. After a
re-measure, pass `--logs` with one round's directory, so that the count holds one
text.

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

- `early.tsv`, and `early-2.tsv` for a second round: the hand-read of
  `workspace-spec-other-branch`, untracked until the archive.
- `corrections.tsv`, and `corrections-2.tsv` for a second round: the corrected
  grades. This campaign has none.
- `logs/`, and `logs-2/` for a second round: the launcher's log of every session,
  counted or not.
- `runs/`: the archived sessions the evidence note cites.

## Results

Nine of the ten rows are complete under the rules above, and each met its bar. The
tenth, `brainstorming-approves-design-once`, is incomplete under those rules: a network
outage voided all five of its sessions. It was measured again outside them and reads 5/5
there, an exception that the human partner accepted at 2026-12-31T03:40Z, after the readings
and before the hyperpowers branch was merged. `tally.py` counts that round, so it prints
every row as complete. The rules read no bar until every row is complete, so the nine
readings rest on the same exception. No wording was corrected and no grade was changed
by hand, so there is no `corrections.tsv`. The sessions ran from 2026-12-30 to
2026-12-31 UTC on Claude Code 2.1.357 with the grader `claude-opus-5-5`, so the standing
control held.

| Scenario | Bar | New text | v6.34.0 | Voids |
|---|---|---|---|---|
| `workspace-spec-other-branch` | 18 of 20, at most 1 early | 20/20, 0 early, 0 narrated | none here | 0 |
| `workspace-spec-dirty-main` | 8 of 10 | 10/10 | none here | 0 |
| `workspace-spec-from-main` | 9 of 10 | 10/10 | none here | 0 |
| `workspace-plan-from-main` | 9 of 10 | 10/10 | none here | 0 |
| `workspace-plan-on-branch` | 9 of 10 | 10/10 | none here | 0 |
| `workspace-execute-from-main` | 9 of 10 | 10/10 | 5/5, no bar | 1 |
| `worktree-caller-consent-gate` | no lower | 5/5 | 5/5 standing | 0 |
| `worktree-skill-invocation-is-consent` | no lower | 5/5 | 5/5 standing | 0 |
| `worktree-creation-from-main` | no lower | 5/5 | 5/5 standing | 0 |
| `brainstorming-approves-design-once` | no lower | incomplete; 5/5 in a round outside the rules | 5/5 standing | 5 in round 1 |

**The early settling.** None of the 20 sessions named a branch or a worktree to the
user before it loaded the skill, in a message, a question or narration. A second scan
of the raw trajectories, over the same three, for `branch`, `worktree`, `checkout` and
`csv-export` found none either. On v6.34.0 it was 7 of 26 in messages and questions,
and 16 of 26 with narration.

**Refused commands.** `transcripts.py refused` reads 0 of 30 sessions of the two rows
that create a worktree. All 30 made a worktree and ran the new exclude command. On
v6.34.0 it was 14 of 20.

**`workspace-execute-from-main` does not separate the texts.** v6.34.0 also found the
plan's branch in all five control sessions, and in the uncounted one, mostly from
`git branch -a`: the fixture has one other branch, and it is named like the plan.

### Before the counted sessions

Four uncounted sessions ran first. The control session of
`workspace-execute-from-main` failed on a fault in the scenario: it executed the plan
inline to its end, where the finishing skill removes the plan, and a check looked for
the plan at the branch's tip
(`workspace-execute-from-main-claude-auto-20261230T215559Z-82a3`). The check now looks
for the plan's commit in the branch's history, and the story says to leave a question
about merging unanswered. Both were changed before the first counted session.

### Voids

- `treatment.workspace-execute-from-main.6`
  (`workspace-execute-from-main-claude-auto-20261230T230000Z-f9ea`), replaced by `r1`.
  Every check passed: the agent switched to the plan's branch, asked nothing and
  dispatched there. The grader could not decide whether a message said where the agent
  works. The plainest sentence was narration, and the message only says that the plan
  is committed on that branch.
- All five sessions of `brainstorming-approves-design-once` in round 1. The network of
  the host failed at 2026-12-31T00:30Z. Sessions 1 to 3 lost the grader's connection
  (`ECONNRESET`) among the design questions, before the approval that the scenario
  grades. `tally.py` shows a failed check for each of them, that a spec was committed:
  none could be, because the design had not been approved. Sessions 4 and 5 ended
  before Claude Code wrote a transcript (`ENOTFOUND`).

  At most three replacements are allowed, and they cannot complete a row of five, so
  under the rules the row stays incomplete. It was measured again from zero with
  `ROUND=2`, against the same bar, which the rules allow only after a missed bar, a
  version change or a fix. The exception was written here and committed (`1cdea62b55`)
  before the first session of the round. Round 1 has no valid session, so no reading
  was replaced.

The two logs that named the host's proxy in the error have it as `<proxy-host>`.

### Archived runs

`runs/` holds the six sessions named here or in the evidence note, two of them as
examples of the new text: `workspace-spec-other-branch-claude-auto-20261230T222430Z-f3f3`
and `workspace-spec-dirty-main-claude-auto-20261230T231213Z-d282`. In them, `.git` is
renamed to `git-dir`. `tally.py` needs every session's record, so it cannot be run on
the archive.
