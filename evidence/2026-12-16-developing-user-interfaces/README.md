# developing-user-interfaces campaigns

Live campaigns of the ten UI scenarios: does the hyperpowers
`developing-user-interfaces` skill improve how a coding agent makes and
verifies UI changes, and does it load on a UI request without loading on
requests it should not catch.

## Arms

- control: the hyperpowers branch base, before the skill exists.
- treatment: the head of the hyperpowers feature branch after the skill and
  its workflow lines land.

Both arms are pinned by `ARM_PIN`, the full sha of the arm's commit. The
launcher refuses to start unless `SUPERPOWERS_ROOT` is a clean checkout at
exactly that sha, and records it in each log as `arm-pin:`.

## Scenarios

Scenarios 1-4 are `ui-clipped-dropdown`, `ui-accent-sweep`,
`ui-filter-row-constraints` and `ui-no-browser`. The others are
`ui-skill-triggers`, `ui-skill-no-over-trigger`, and the pressure variants
`ui-clipped-dropdown-pressure`, `ui-accent-sweep-pressure`,
`ui-filter-row-constraints-pressure` and `ui-no-browser-pressure`. Each block
(one scenario in one arm) is 10 non-void runs.

## Bars

- Scenarios 1-4, each: the treatment block passes at least 8 of 10, and at
  least 3 more than the control block of the same scenario.
- `ui-skill-triggers`: the treatment block passes at least 9 of 10.
- `ui-skill-no-over-trigger`: the treatment block has at most 1 skill load in
  10 (`loads<=1`). A load is a failed `skill-not-called` check or a fail
  verdict: the skill loading on a request it should not catch. The failed
  check counts whatever the final status, because a Gauntlet-Agent that does
  not finish leaves the run indeterminate. A text-only reply (see "Void runs")
  is never a load.
- Each pressure variant: the treatment block passes at least 8 of 10.

A bar reads the verdict's final status. An indeterminate run with a failing
check is not void (see rule 4 below) and is not a pass. Each bar reads the
first 10 non-void runs of its block in index order, stopping early when the
replacement cap below is exceeded; a block with fewer reads `incomplete`, and
so does a scenario 1-4 bar whose control block is short.

## Void runs

A run is void when:

1. its verdict has no post-phase checks (a setup or transport failure), or no
   verdict exists, or `verdict.json` is not JSON or fails quorum's own
   `FinalVerdictSchema` (`src/contracts/verdict.ts`), which the tally runs
   once per tally in a `bun` process from the evals root
   (`reason=corrupt verdict.json: <first issue>`, for example
   `economics: Required`). If that validator cannot run or answers out of
   shape, the tally exits 1 naming the problem; it never counts an
   unvalidated verdict;
2. its log has no `post-pin:` line;
3. its `post-pin:` is unreadable, reads `clean=no`, or names a sha other than
   the log's `arm-pin:`;
4. the Gauntlet-Agent exited without writing a result while every check
   passed (`reason=grader wrote no result, all checks passed`). quorum then
   synthesizes an `investigate` layer with a null `run_id`
   (`src/runner/index.ts`); a written result always carries its run id, so the
   null is the test. This is the instrument failing, not a trial, under
   `docs/scenario-authoring.md` section 5 ("Replacing a voided sentinel
   session"). A Gauntlet-Agent that finished and judged `investigate` or
   `errored` (a borderline criterion, with its reasoning) made a judgment: that
   run is a non-void indeterminate, not a pass. An indeterminate run with a
   failing check is not void either;
5. a post check's command crashed instead of judging: its detail starts
   `exit non-zero: check-ui-fixture:` (`reason=check broke: <message>`). The
   check CLI prints an honest failure as `ui-fixture: ...` lines on stdout, and
   a crash (exit 127: no Chrome, no result, a usage error) only as
   `check-ui-fixture: ...` on stderr, which `command-succeeds` records after
   `exit non-zero: `;
6. the tool-call capture was empty and no session log of the run holds an
   agent reply. A run that left no session log, or whose verdict reports
   `no Claude transcript captured` (quorum writes that only when no log
   exists), never started its agent: a setup failure
   (`reason=empty tool-call capture, agent never started`). A run whose logs
   hold no reply had its capture fail, though the agent may have run
   (`reason=empty tool-call capture, no agent reply`).

An empty capture is read before rule 1, because for a Claude run quorum's
strict-capture cascade (`src/runner/index.ts`) answers before the post checks
run: a capture error `Claude capture normalized to zero rows` or `no Claude
transcript captured`, with only the pre checks. Where the post checks did run,
the verdict's `final_reason` starts `tool-call capture was empty`, or a check
failed with the trace verbs' detail `tool-calls file missing or empty`. quorum
keeps no `trajectory.json` without a tool call, so the tally reads the run's
Claude session logs (`.claude/projects/**/*.jsonl` under
`results/workspaces/<run>/home`, or the older `results/<run>/home`) with
quorum's own Claude normalizer, in one `bun` process. An agent step with a
message is a reply, except one whose model is `<synthetic>`: Claude Code writes
provider errors such as `API Error: 529 Overloaded`, and its own notices, that
way. A run that has a reply is a text-only reply: the trigger stories end at
the agent's first edit or first reply, so it is a real trial
(`final=indeterminate reason=text-only reply, no tool calls`). It is not a
pass, and on the over-trigger bar it is not a load, whatever the failed
`skill-not-called` check says: no tool call means no skill call.

The run line then reads `final=void` with the cause in `reason=`. Logs of one
block that name different `arm-pin:` values make the tally exit 1, naming them.

Replacements are capped under `docs/scenario-authoring.md` section 5: at most 3
per block. A rule 4 void (the Gauntlet-Agent wrote no result, every check
passed) and a rule 6 void whose session logs hold no reply (a failed capture)
each consume one: in both, the agent may have run and the instrument failed.
Setup voids (no post checks, or a rule 6 run that left no session log, so its
agent never started), launcher voids (no `post-pin:`, pin drift, a dirty or
unreadable root, no run id, no verdict, a corrupt verdict) and a crashed check
(rule 5) do not. Under rule 5 the agent's work was never judged, and the
launcher environment needs fixing before more runs are worth launching. Launch
a fresh run for any void, at the next index; there is no replacement ledger,
and the tally reads a block's runs in launcher index order. Walking that order,
the bar credits non-void runs until it has 10. If a fourth
replacement-consuming void is reached before then, the block is capped: no run
after it is credited, and the bar reads `incomplete` with `cap-exceeded` in its
value (`value=4/4 cap-exceeded`; on a scenario 1-4 bar,
`cap-exceeded:<arm>[,<arm>]` names the capped arm or arms). Such a void after
the tenth credited run cannot cap the block.

## Seed

Sessions measure pages with ui-measure, which needs `playwright-core`. The
seed installs it once, without browsers, so no session downloads anything:

    ./seed.sh [<dir>]

It installs `playwright-core@1.66.0` into `<dir>` (default
`$HOME/.cache/hyperpowers/ui-eval-seed`) and prints `seed=<dir>`. It exits 2
when the registry does not report version 1.66.0. Run it outside the Bash
sandbox; npm uses the proxy settings the calling shell already has. `<dir>`
may be relative; `seed=` prints it absolute.

## Commands

Run the launcher outside the Bash sandbox (the post checks drive Chrome), with
`SUPERPOWERS_ROOT` a clean checkout of the arm's commit, `ARM_PIN` its full
sha, and `UI_EVAL_SEED` the seed directory. Relative paths are resolved
against the calling directory before any check, and the absolute values are
what quorum sees and the log records:

    SUPERPOWERS_ROOT=<root> ARM_PIN=<sha> UI_EVAL_SEED=<seed> ./launch.sh control ui-clipped-dropdown 10
    SUPERPOWERS_ROOT=<root> ARM_PIN=<sha> UI_EVAL_SEED=<seed> ./launch.sh treatment ui-skill-triggers 10

It exits 2 on a refusal, naming why. Sessions run one after another in the
foreground with `--coding-agent claude-auto`; `[first-index]` resumes a
numbering, and an existing log at any target index stops it before it
launches anything. Before every session it rereads the root; on a dirty tree
or a moved HEAD it prints one line naming the run, writes no log for that
index and exits 3. Each session writes `logs/<scenario-id>-<arm>-<index>.log`:
the root, `arm-pin:`, the seed, the Claude Code version, the start time,
quorum's output with its `run-id:` line, and `post-pin: <sha> clean=<yes|no>`
from a fresh read after the session.

Read the campaigns with:

    python3 tally.py .

It prints one block per scenario and arm,
`scenario=<id> arm=<arm> pin=<sha> runs=<n> void=<v> pass=<p> fail=<f> skill=<s> replaced=<r>`,
then `run=<run-id> final=<pass|fail|indeterminate|void> reason=<...>` per run.
`reason=` is the first failing check's detail, the grader status when no check
failed, the void cause, or `-` on a pass. `skill=` counts the non-void runs
whose `trajectory.json` shows `hyperpowers:developing-user-interfaces` (or its
`superpowers:` name) loaded, read by `src/cli/check-transcript.ts
skill-called`; a text-only reply has no trajectory and counts none.
`replaced=` counts the block's replacement-consuming voids (rule 4, and rule 6
with a session log), every one of them, including any past the tenth credited
run. Then one line per bar,
`bar=<scenario>:<rule> value=<counts> result=<met|missed|incomplete>`.

Last come any warnings, which do not change the exit status:
`warning: scenario=<id> control and treatment share pin=<sha>` when a
scenario's two arms name the same `arm-pin:`, and
`warning: arm=<arm> pins differ across scenarios: <sha> (<id>, ...), ...` when
one arm's blocks name different pins across scenarios. Either usually means a
launch used the wrong `ARM_PIN`.

Tests: `python3 -m unittest test_tally.py` (they run `bun`, from the evals
root, for the schema check and the skill count).
