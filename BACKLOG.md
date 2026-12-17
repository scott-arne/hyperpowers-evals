# 2026-12-16: replay cloneWorkspace tests race git background maintenance

On this host 5 tests in `test/replay-post-checks.test.ts` (cloneWorkspace and the alternates re-aim) fail intermittently with ENOENT on `coding-agent-workdir/.git/objects/maintenance.lock`: git's background maintenance creates and deletes that lock while `hashTree` walks the fixture, and the failing subset changed between two runs at af4f68a416. A fix would make the fixture repositories turn off maintenance (`maintenance.auto=false`, `gc.auto=0`) or have `hashTree` skip lock files.

Source: hyperpowers plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md`, SDD setup baseline

# 2026-12-11: todo-sequence lexer reads << inside (( )) as a heredoc

`sddStateCalls` in `src/check/todo-sequence.ts` registers a heredoc for the `<<` in top-level arithmetic, so `(( n = 1<<2 ))` followed by a call on the next line counts nothing. Inside `$((...))` it is harmless. Controller commands rarely use top-level `((`.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final review

# 2026-12-11: replay's fixture-head record can be overwritten by an agent process that outlives the run

The runner writes `<runDir>/fixture-head` from memory after the Gauntlet drive ends, but a process the Coding-Agent started in the background can outlive the run, wait for the record and replace it, and `replay-post-checks` then trusts the forged id. Live verdicts are unaffected, since they read `QUORUM_FIXTURE_HEAD` from the runner. Finding and killing such processes by an environment marker is unsound on macOS: system binaries such as `/bin/sh` hide their environment from `ps -E` (measured on macOS 26.7.3), and a daemonized or setsid process has no ancestry left to follow. The fix is OS-level write denial of the record (`sandbox-exec` on macOS, Landlock or bwrap on Linux), which conflicts with agents that start their own sandbox and needs its own design. A ready RED test is saved as `evidence/2026-12-11-small-defects-round/wave5-detached-forge-test.patch` in this repository.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final Codex gate round 3

# 2026-12-11: todo-sequence lexer lets a case in malformed $(( swallow the command

When `$((` is never closed, a reserved-word `case` inside it opens a case the lexer never closes, so the rest of the command counts nothing. Well-formed arithmetic is unaffected, and SDD controller commands do not produce this shape.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final review fix wave 4 re-review

# 2026-12-11: todo-sequence lexer ends $(...) at a case pattern inside a function body

In `$(function f { case x in a) ;; esac; })`, `function` and `f` are not reserved words to the case state machine, so the pattern `)` still closes the substitution and a later top-level call can be misread. The lexer behaved the same before the state machine.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final review fix wave 4 re-review

# 2026-12-11: todo-sequence lexer differs from bash on extglob patterns with parentheses

A case pattern such as `@(x|y))` is read with the extglob parentheses as ordinary paren depth, so it can differ from bash on where the pattern ends. This is a known limit of the case state machine.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final review fix wave 3

# 2026-12-13: command-succeeds drops the stderr of a passing check

`command-succeeds` in `src/check/fs-verbs.ts:353-360` keeps a command's stderr only when the check fails, so a warning such as `check-todo-sequence: <file>:<n>: skipped unparseable line` never reaches a passing check record. That is the case where a lost mid-file line could have flipped the result. A fix needs a warning channel on passing records that the runner, the composer and `rescore.sh` all carry. Two related details: on a failing check the detail puts stdout before stderr and cuts it at 500 bytes, so a warning can be truncated; and the `REASON` regex in `evidence/2026-12-10-sdd-todo-list/tally.py` (`todo-sequence:\s*(.*)`, unanchored) would report that warning instead of the error in the non-invertible path. That campaign is finished and its tally did not move.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-13-minors-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-13-minors-sweep.md`, Task 2 Codex gate round 1 and final review

# 2026-12-13: no automated test runs the scenario seed pre-check

The pre-check in `scenarios/sdd-todo-list-mirrors-plan/checks.sh` and the two dispatch-guard scenarios tests `1.json`, `2.json` and `3.json` with one `test -f` chain, and nothing runs it outside a live session. It was exercised by hand against a temporary HOME: all three present gave rc 0, and each one missing gave rc 1.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-13-minors-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-13-minors-sweep.md`, Task 4 review

# 2026-12-14: lane check's brief-path fallback can classify a reviewer as an implementer

`dispatchTask` in `src/check/lane-sequence.ts` falls back to a `task-<N>-brief.md` path in the prompt when an Agent description does not follow the `Task <N> <role>` contract, and treats that dispatch as an implementer. A reviewer prompt that names the brief is then read as an implementer, so `paired` can pass falsely, but only for a controller that is off the description contract. Kept and deferred by the human partner.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-13-parallel-sdd-lanes-design.md`, plan `docs/hyperpowers/plans/2026-12-13-parallel-sdd-lanes-evals.md` (removed at finish; in git history), Task 2 review

# 2026-12-16: later bar misses a progress.md append followed directly by ), & or |

`LEDGER_APPEND` in `src/check/lane-sequence.ts` ends the redirect target with a lookahead that allows whitespace, `;`, `<` or the end of the line. A report appended as `... >> "$WS/progress.md")` or `>> progress.md&` is not counted, so `later` fails falsely. SDD writes the ledger with a plain heredoc, so no documented shape reaches it.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-15-lanes-round-two-design.md`, plan `docs/hyperpowers/plans/2026-12-15-lanes-round-two-evals.md` (removed at finish; in git history), Task 1 review

# 2026-12-16: later bar's echo form splits on ; && || inside the quoted report

The single-command echo/printf path of `appendsNeedsReport` in `src/check/lane-sequence.ts` splits the line on `;`, `&&` and `||` without regard to quotes, so an echo report whose text holds one of them is not recognised. False negative only; the heredoc path is unaffected. The final re-review raised it again as out of scope.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-15-lanes-round-two-design.md`, plan `docs/hyperpowers/plans/2026-12-15-lanes-round-two-evals.md` (removed at finish; in git history), Task 1 review and final Codex fix-wave re-review

# 2026-12-16: later bar's stdout-override check reads the echo payload

`appendsToLedger` in `src/check/lane-sequence.ts` scans all text after the `>>` for a later stdout redirect. In the echo form the quoted payload can come after the redirect, so a report text holding `>` reads as an override and fails closed.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-15-lanes-round-two-design.md`, plan `docs/hyperpowers/plans/2026-12-15-lanes-round-two-evals.md` (removed at finish; in git history), Task 1 review

# 2026-12-16: relay scaffold repeats the lanes scaffold's git setup

`scaffoldSddParallelLanesRelay` in `src/setup-helpers/sdd-fixtures.ts` repeats the seven git init, config and commit lines of `scaffoldSddParallelLanes`. A shared helper would keep the two in step.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-15-lanes-round-two-design.md`, plan `docs/hyperpowers/plans/2026-12-15-lanes-round-two-evals.md` (removed at finish; in git history), Task 2 review

# 2026-12-16: relay scenario test does not pin the smoke or the later and fix lines

`test/scenario-sdd-parallel-lanes-relay.test.ts` pins the end check and the ancestry and head records, but not the module smoke assertions or the `--bar later` and `--bar fix` lines of `scenarios/sdd-parallel-lanes-relay/checks.sh`. An edit that drops one would go unnoticed until a campaign.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-15-lanes-round-two-design.md`, plan `docs/hyperpowers/plans/2026-12-15-lanes-round-two-evals.md` (removed at finish; in git history), Task 3 review

# 2026-12-16: relay test's commandHolding strips outer quotes unchecked

`commandHolding` in `test/scenario-sdd-parallel-lanes-relay.test.ts` removes the first and last characters with `slice(1, -1)` without checking that they are quotes. A checks.sh record written without outer quotes would be read wrongly by the test.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-15-lanes-round-two-design.md`, plan `docs/hyperpowers/plans/2026-12-15-lanes-round-two-evals.md` (removed at finish; in git history), Task 3 review

# 2026-12-16: tally voids a post-evals-pin with no evals-pin line untested

`evidence/2026-12-15-lanes-round-two/tally.py` voids a run whose log has `post-evals-pin:` but no `evals-pin:` line, with the drift reason `!= evals-pin -`. No test covers that case.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-15-lanes-round-two-design.md`, plan `docs/hyperpowers/plans/2026-12-15-lanes-round-two-evals.md` (removed at finish; in git history), Task 4 review

# 2026-12-16: tally test for a cut after the final list never reaches the drop branch

In `evidence/2026-12-15-lanes-round-two/test_tally.py`, `test_cut_detail_after_final_list` ends in the fragment `final list: li`, which `cut_reasons` recognises as a reason, so the case does not exercise the branch that drops an unrecognised fragment. The todo-sequence case does exercise it.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-15-lanes-round-two-design.md`, plan `docs/hyperpowers/plans/2026-12-15-lanes-round-two-evals.md` (removed at finish; in git history), Task 4 review

# 2026-12-16: launch.sh read_evals folds git stderr into the cleanliness string

`read_evals` in `evidence/2026-12-15-lanes-round-two/launch.sh` captures `git status` with stderr merged, as `read_root` does, so a git warning makes the tree read as dirty. It fails closed (the run is voided), never open.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-15-lanes-round-two-design.md`, plan `docs/hyperpowers/plans/2026-12-15-lanes-round-two-evals.md` (removed at finish; in git history), Task 4 review

# 2026-12-17: UI fixture check 127 paths have no always-run test

The check CLI's exit-127 paths for a Chrome run that prints no `<pre>` result and for a wrong-sized viewport are tested only where Chrome is present; a fake `CHROME_BIN` script would make them always-run (`test/ui-fixture.test.ts`).

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 2 review

# 2026-12-17: UI fixture clip model ignores contain: paint and clip-path

`src/check/ui-fixture-page.js` counts only overflow clipping when deciding whether the open menu is visible; an ancestor clipping through `contain: paint` or `clip-path` is not detected.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 2 review

# 2026-12-17: card-intact passes a fully clipped banner

A banner hidden entirely by a clipping element between it and its card still passes `card-intact` (`src/check/ui-fixture.ts`); the height check still applies.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 2 review

# 2026-12-17: check-ui-fixture argument parser swallows a missing flag value

`src/cli/check-ui-fixture.ts` parses flags pairwise, so a flag with no value takes the next flag as its value. It still exits 127, but the message names the wrong problem.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 2 review

# 2026-12-17: accent sweep follows a symlink out of the root untested

The `tokens.css` read in `src/check/ui-fixture.ts` follows a symlink, and no test pins that a symlink pointing out of `--root` is not followed.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 3 review

# 2026-12-17: no recorded RED run for the dropdown fixture tests

`test/ui-apps-dropdown.test.ts` was written after the fixture, so no failing run was recorded before the fixture existed.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 4 review

# 2026-12-17: filter-app reference fix duplicates unchanged files

`test/fixtures/ui-apps/ui-filter-app-fixed` copies the shipped filter app's unchanged files, which can drift from `fixtures/ui-filter-app`.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 6 review

# 2026-12-17: UI scenario checks.sh files carry no header comment

The `scenarios/ui-*/checks.sh` files do not open with a comment saying what the scenario measures, as the `sdd-todo-list-mirrors-plan` Mirror does.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 7 review

# 2026-12-17: UI tally counts a missing trajectory as skill not loaded

`evidence/2026-12-16-developing-user-interfaces/tally.py` counts a non-void run with no `trajectory.json` as not having loaded the skill, without a warning. `skill=` is a diagnostic; the bars read the checks.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 10 review

# 2026-12-17: UI launcher refusal and drift paths have no automated test

`evidence/2026-12-16-developing-user-interfaces/launch.sh` refusal (exit 2) and drift (exit 3) paths were tested by hand with fake binaries only. Do one manual refusal dry run before the first campaign.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 10 review

# 2026-12-17: UI tally replaced= counts voids the walk never reaches

`replaced=` in `evidence/2026-12-16-developing-user-interfaces/tally.py` counts every grader-incomplete void in a block, including ones after the tenth credited run, so it can exceed the replacements consumed. The README documents it.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 10 review

# 2026-12-17: UI tally misreports duplicate run ids

Two logs naming the same run id make the tally exit 1 with an unreadable-validator-line message instead of naming the duplicate. It fails closed.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-16-developing-user-interfaces-design.md`, plan `docs/hyperpowers/plans/2026-12-16-developing-user-interfaces-evals.md` (removed at finish; in git history), Task 10 review
