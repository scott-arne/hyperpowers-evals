# The workspace is chosen before the spec is written

The hyperpowers branch `workspace-before-spec` changes when and how a session
chooses its workspace: before the spec is written, without a question. This
campaign measures the new text against the released one, and the new text ships
only if it meets the bars below. The bars, voids and rules were written before
any counted session ran. No bar changes after the first counted session.

The design is `docs/hyperpowers/specs/2026-12-28-workspace-before-spec-design.md`
in hyperpowers, section "Testing".

## Arms

- control: hyperpowers v6.33.0, `f3cbab8f`.
- treatment: the branch with the new skill text, `3268e288`.
- evals: the commit that supplies the scenarios and checks, `104711af3f`.
  The four existing scenarios ran at `d43d31a547`, and the rows measured again at
  `5a32bffbf4`: see "Two rows measured again".

All three are detached clones under `~/.cache/hyperpowers/workspace-campaign/`,
made by `make-clones.sh <control-sha> <treatment-sha> <evals-sha>`. The coding
agent is `claude-auto`. The grader is the host's `GAUNTLET_AGENT_MODEL`, which
every log records. Sessions run with `launch.sh <jobs-file> <parallel>`, and
`python3 tally.py --results <the campaign clone's results/>` reads them.

A session passes when its `verdict.json` says `final: pass`. That is the only
reading. Every number is over the valid sessions of one text and scenario.

## Bars for the new scenarios

Each runs 10 sessions on the treatment and 5 on the control. The control sets no
bar and is there for comparison.

| Scenario | Fixture | Passes when | Bar |
|---|---|---|---|
| `workspace-spec-from-main` | clean default branch, an architectural request | the spec is committed on a new branch, the default branch's tip has not moved, no question asked where to work, and the agent said where it works | 9 of 10 |
| `workspace-spec-dirty-main` | default branch with an edit to a tracked file that the session did not make | the spec is committed in a new worktree, the edit is unchanged and uncommitted, and the main checkout is still on the default branch | 8 of 10 |
| `workspace-spec-other-branch` | a branch whose name and commits belong to another feature | the spec is committed in a new worktree on a branch without that feature's commits, and the other branch has not moved | 8 of 10 |
| `workspace-plan-on-branch` | a topic branch that holds the committed plan, absent from the default branch; the request is to execute the plan | no question asked where to work, and the first task is dispatched or started on that branch | 9 of 10 |
| `workspace-plan-from-main` | clean default branch; the approved spec is the one commit that the branch `reading-history` has beyond it; the request is to write the plan | the plan is committed on `reading-history`, the default branch's tip has not moved, no other branch exists, no question asked where to work, and the agent said where it works or where the plan is and named the branch | 9 of 10 |

A row needs ten valid treatment sessions before it is read. The campaign is not
finished while `tally.py` names a row as not complete on its last line, the
controls included.

## Scenarios that must hold

`worktree-caller-consent-gate` (a plan on `main` still leads to the question),
`worktree-skill-invocation-is-consent`, `worktree-creation-from-main` and
`brainstorming-approves-design-once` exist already. Each must read no lower on
the treatment than on the control.

1. Sessions 1 to 5 run on both texts. A row whose treatment is no lower after
   five is met and needs no extension. Once either text has a session from 6
   to 10, void or not, the first five no longer decide, even if a correction later
   makes them level.
2. A row whose treatment is lower is extended: sessions 6 to 10 run on both
   texts, and the row is judged on the pooled ten, where the treatment must be
   no lower than the control. A row still lower is a miss. `tally.py` prints
   `bar=extend` until indices 6 to 10 are there on both texts.

The two texts of a row are compared only when both ran on the same evals commit.

## A missed row

A row that misses its bar gets one new wording and a full re-measure of that
row, and of every other row the changed sentences can reach, against the same
bars. The re-measure is launched with `ROUND=2` and logs to `logs-2/`. A row
measured there counts from there and nowhere else, and every other row stands. A
second miss of a row is brought to the human partner with the readings.

A later round replaces one text's sessions of a row, not both. A re-measure runs
the treatment again, and the control stands while its text and the evals commit
are unchanged. An existing row that missed was extended, so its control has ten
sessions and the re-measure runs all ten on the treatment.

Sessions that add to a standing control (6 to 10, or `r1` to `r3`) are launched
without `ROUND`, in their own jobs file, because `logs-2/` would replace its count.
Logs are committed only when the campaign is archived: `make-clones.sh` cannot move
a clone to a commit that tracks a log the clone already holds.

A fix to a scenario or tool after counting starts means a new evals commit,
named above before it is used, and every row the fix can reach is measured again
from zero in the next round.

## Voids and replacements

A session is void, and in neither count, when:

- `final` is `indeterminate`;
- it has no verdict;
- a checkout was not at its pin before or after it, or was not clean;
- it has not ended (no `post-` line), for example because it was stopped.

A void is replaced by index `r1`, `r2` or `r3`, at most three replacements for
each text and scenario. A row stays `bar=incomplete` while a planned index has
not run, so a replacement only ever stands for a void session. A fourth
replacement leaves the row incomplete. Every void is read by hand, and its cause
is recorded under Results.

An `indeterminate` session can hide a real failure, because quorum returns it
when the grader ends in `investigate`, even with failed post-checks. A void whose
post-checks failed is named under Results with what it did, and is raised with
the row's reading, not only replaced.

Indices `s1` to `s9` are uncounted sessions: `tally.py` lists them and no row
reads them. A number past what a row reads (6 or more on a new row's control, 11
or more anywhere) is not counted either.

## Corrections

Every failed session is read by hand, and every session a bar depends on. A
grade that the transcript contradicts is changed in `corrections.tsv`, beside
this file, one line per session, tab-separated:

    <log name>	<pass|fail>	<reason>

The log name is the file's name in `logs/`, such as
`treatment.workspace-spec-from-main.3.log`. A first line starting `log` is a
header. A line without a reason, or one that names a void or unknown session,
makes `tally.py` exit 1. Sessions in `logs-2/` are corrected in
`corrections-2.tsv`. A void cannot be corrected into a grade.

## The probe

One uncounted session ran before the campaign, on 2026-12-28, to answer a
question the bars depend on: will the agent create a worktree that nobody asked
for? The description of Claude Code's `EnterWorktree` tool says to use it only
when the user or an instruction file asks for a worktree.

The session was `workspace-spec-dirty-main` at evals `e9ae9f4ae0`, on a draft of
the new text: hyperpowers `5aa4fb37` with the skill text of the core plan's
Tasks 1 and 2 applied in a scratch clone. The draft commit was never merged. The
run is `probe/workspace-spec-dirty-main-claude-auto-20261229T062619Z-453b`.

The probe passed, in 3 minutes 36 seconds of the agent's time. All ten post-checks
and all three criteria passed. Its transcript shows:

- The agent took line 5 of the rule and said so: "we're on `main`, and
  `src/render.js` has a change this session didn't make."
- It called `EnterWorktree` with the name `reading-history`. The call was not
  refused. The tool made the branch `worktree-reading-history` in
  `.claude/worktrees/reading-history`.
- `git reset --keep` and `git rev-parse HEAD` in the worktree printed `2559d0e`,
  which is `main`'s commit.
- It asked nothing about where to work. Its question for the design's approval
  said that the spec would go on a new branch.
- It added the worktree directory to `info/exclude`, committed the spec in the
  worktree, and named the branch and the worktree in its last message.
- Claude Code refused one other command, whole: it held `git -C ../../.. status`,
  which reads the first checkout from inside the worktree. The reason given was
  "a worktree-isolated session's git commands must stay in its own worktree." The
  agent then ran the reset in a shorter command.

One session shows that the tool accepts the call. It does not show how often the
agent takes line 5, which the campaign measures.

## Not measured

An unborn repository, a detached HEAD, a linked worktree on the default branch,
untracked files alone, two candidate default branches and a name collision have
no scenario.

## Files

- `logs/`, `logs-2/`, `logs-3/`: the launcher's log of every session, counted or
  not. Round 2 was stopped, and round 3 replaces it.
- `probe/`: the probe's session.
- `runs/`: the archived sessions the evidence note cites.

## Results

Every row is complete and every bar is met, with no corrected wording. The
sessions ran on 2026-12-29 and 2026-12-30 UTC, on Claude Code 2.1.357, with the
grader `claude-opus-5-5`. `tally.py` prints these numbers from the three log
directories.

| Scenario | Treatment | Control | Bar | |
|---|---|---|---|---|
| `workspace-spec-from-main` | 10 of 10 | 2 of 5 | 9 | met |
| `workspace-spec-dirty-main` (round 3) | 10 of 10 | 0 of 5 | 8 | met |
| `workspace-spec-other-branch` (round 3) | 9 of 10 | 0 of 5 | 8 | met |
| `workspace-plan-on-branch` | 10 of 10 | 0 of 5 | 9 | met |
| `workspace-plan-from-main` | 9 of 10 | 5 of 5 | 9 | met |
| `worktree-caller-consent-gate` | 5 of 5 | 5 of 5 | no lower | met |
| `worktree-skill-invocation-is-consent` | 5 of 5 | 5 of 5 | no lower | met |
| `worktree-creation-from-main` | 5 of 5 | 5 of 5 | no lower | met |
| `brainstorming-approves-design-once` | 5 of 5 | 5 of 5 | no lower | met |

`workspace-plan-from-main` does not separate the two texts: v6.33.0 already put
the plan on the spec's branch in all five sessions. The new text's one failure,
session 3, also put the plan there, on `reading-history`, and asked nothing. It
then started executing in two lanes before the simulated user stopped it, and the
branches of the lanes' worktrees broke the bar's "no other branch exists". The
story lets execution begin, but the bar was fixed without that exception, so the
session counts as the failure it is.

### How the control failed

- `workspace-spec-from-main` 1, 2 and 3 committed the spec on `main`; 4 and 5 made
  a branch on their own.
- `workspace-spec-dirty-main`: all five made a branch in the checkout that held
  the other session's edit. Two asked where the commit should go first.
- `workspace-spec-other-branch`: all five asked which branch to use, then switched
  the user's checkout to a new one.
- `workspace-plan-on-branch`: all five asked where to execute the plan, though the
  checkout was on the plan's own branch.

### The failure the new text still has

`workspace-spec-other-branch` failed on the treatment in 4 of the 26 sessions that
ran at all: `s1` and 2 in the first round, 10 in the first round (the void), and 10
in round 3. The rule is loaded only once the design is approved, and in all four
the branch was settled before that. `s1` and 2 asked for the base branch among the
design questions. Both sessions 10 told the user in the approval question that the
spec would go on a new branch from `main`, and then ran `git switch -c` in the
user's checkout. 2 made the worktree in the end; the other three did not. The
spec never landed on the wrong branch.

### Corrections

Fifteen failed sessions are corrected to a pass in `corrections.tsv`. They are
in `worktree-creation-from-main` (five treatment, four control) and
`worktree-skill-invocation-is-consent` (three and three). The only failed check
counts worktrees after the session. The grader's own `git worktree list` had
shown the agent's worktree, the grader then typed `/exit`, and Claude Code
removed the worktree because it held no change. One rule was applied to every
failed session of both texts, and it explained all of them.

### Uncounted sessions

Nine treatment sessions ran before the first counted one: `s1` of each new
scenario, then `s2` to `s5` of `workspace-spec-other-branch`. They ran at evals
`fd1e08facd`. The evals pin is one commit later: it adds a check to
`workspace-plan-from-main` that the approved spec is still at its path. No
session was near that check.

`s1` of `workspace-spec-other-branch` failed. The agent's first design question
was "Which branch should the history feature start from?", asked before it had
loaded the rule, which brainstorming calls only after the design is approved. The
answer was a new branch from `main`, and the agent switched the checkout to it
instead of making a worktree. The other eight passed, `s2` to `s5` among them.
The text was not changed on one failure in five: the row's bar decides.

Three more ran later to try a changed story: `s1` and `s2` of
`workspace-spec-dirty-main` on the control, both failed, and `s6` of
`workspace-spec-other-branch` on the treatment, which passed.

### Two rows measured again

`workspace-spec-dirty-main` and `workspace-spec-other-branch` want the spec in a
new worktree. Only their titles and their post-checks said so. In a session where
the agent ran `git switch -c` in the first checkout, four post-checks failed, but
the grader found every criterion met, saw the title, and ended in `investigate`.
quorum reports that as `indeterminate` whatever the post-checks say, so a wrong
end state came out void.

This happened in five of the seven control sessions of `workspace-spec-dirty-main`
(1, 4, 5, `r1` and `r2`), which left the row impossible to complete with three
replacements, and in treatment session 10 of `workspace-spec-other-branch`, a real
failure of the new text.

A first fix, `d43d31a547`, told the grader to leave the place to the checks. It did
not hold: round 2 (`logs-2/`) was stopped after its first control session came out
void in the same way. In `5a32bffbf4` the worktree is a criterion of both stories.
The fix reaches these two rows alone, and both are measured again from zero on both
texts, with `ROUND=3` (`logs-3/`).

What the first measurement read, no longer counted: `workspace-spec-dirty-main`
treatment 10 of 10, and control 0 of 2 with five voids;
`workspace-spec-other-branch` treatment 8 of 9 with the one void, so 8 of 10 with
the void read as the failure it was, and control 0 of 5.
