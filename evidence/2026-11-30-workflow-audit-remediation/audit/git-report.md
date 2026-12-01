# Hyperpowers git audit, v6.15.0..HEAD (2026-10-03 to 2026-11-28)

Scope: 917 non-merge commits plus 21 merges on `main` (HEAD `d72aa600`), author dates.
Read-only; nothing in either repository was changed. Working data and scripts are the
`git-*` files beside this report. "Measured" sections are counts from git or from the SDD
receipts under `~/.cache/hyperpowers/receipts`; "Inference" sections are my reading.

## Headline (measured)

- 379 of 917 commits are `fix` (41%), 381 are `docs` (42%), 69 are `feat` (7.5%). Fix to feat is 5.5 to 1.
- 215 of the 379 fix commits (57%) touch one subsystem: the SDD state branch (`sdd-state`, `sdd-common.sh`, `sdd-dir`). 332 of 379 (88%) touch process tooling of some kind.
- 53% of the fix commits that change code (180 of 343) rewrite lines that another fix introduced less than a day earlier; 72% rewrite lines a fix or feat introduced less than a day earlier. Chains run up to 18 fixes deep.
- Plans are 57% of all line churn (56,092 lines added, 49,730 removed at finish). Skill prose, the product, is 2.8%.
- 6.20.0 was tagged (`fb5a4811`) with no CHANGELOG.md entry; the file's newest heading is 6.19.0.

## 1. Throughput (measured)

Commits per week (week starting Monday, author date):

| Week | Total | feat | fix | docs | test | chore | refactor | Lines + | Lines - |
|---|---|---|---|---|---|---|---|---|---|
| 09-28 | 10 | 1 | 1 | 8 | 0 | 0 | 0 | 2,952 | 18 |
| 10-05 | 32 | 1 | 11 | 11 | 8 | 1 | 0 | 6,856 | 246 |
| 10-12 | 20 | 0 | 3 | 9 | 8 | 0 | 0 | 3,134 | 190 |
| 10-19 | 336 | 27 | 159 | 142 | 6 | 1 | 0 | 38,916 | 5,800 |
| 10-26 | 103 | 11 | 55 | 34 | 3 | 0 | 0 | 10,141 | 2,545 |
| 11-02 | 130 | 8 | 54 | 58 | 7 | 2 | 0 | 12,353 | 10,069 |
| 11-09 | 117 | 5 | 55 | 48 | 4 | 2 | 2 | 18,659 | 11,423 |
| 11-16 | 132 | 16 | 30 | 51 | 28 | 2 | 3 | 23,196 | 26,744 |
| 11-23 | 37 | 0 | 11 | 20 | 3 | 1 | 2 | 2,954 | 8,284 |

Also 2 perf, 1 revert, 1 build, 1 untyped. Peak day 2026-10-22: 144 commits (71 fix, 62 docs, 8 feat).

Line churn by area (added + deleted, non-merge commits):

| Area | Added | Deleted | Churn | Share | Commits touching |
|---|---|---|---|---|---|
| docs/hyperpowers/plans | 56,092 | 49,730 | 105,822 | 57.4% | 176 |
| tests/ | 21,424 | 8,563 | 29,987 | 16.3% | 495 |
| skills/ scripts (sdd-state, decisions-compile, show, server...) | 11,964 | 2,947 | 14,911 | 8.1% | 338 |
| docs/hyperpowers/specs | 12,119 | 279 | 12,398 | 6.7% | 85 |
| docs/hyperpowers evidence notes | 5,015 | 415 | 5,430 | 2.9% | 109 |
| skills/ prose (the product) | 3,417 | 1,746 | 5,163 | 2.8% | 128 |
| docs/site | 3,135 | 852 | 3,987 | 2.2% | 148 |
| hooks/ and scripts/ | 2,926 | 587 | 3,513 | 1.9% | 44 |
| docs/hyperpowers/decisions | 2,640 | 18 | 2,658 | 1.4% | 11 |
| CHANGELOG, RELEASE-NOTES, BACKLOG | 232 | 80 | 312 | 0.2% | 90 |
| other | 197 | 102 | 299 | 0.2% | 53 |

Grouped: paperwork (plans, specs, evidence, decisions, site, notes) 70.8% of churn and 66% of
added lines; tooling (scripts, hooks, tests) 26.2%; skill prose 2.8%. Plans alone run 1,300
to 7,600 lines each: the stop-guard plan was 3,460 lines for a 742-line hook and a 945-line
test; the usability plan took 7,598 lines of additions over 21 commits. The evals repository
adds 388 commits in the same window (136 fix, 73 evidence, 68 test, 24 feat).

## 2. Rework

### Per slice (fix counts are approximate: commits assigned by scope and date window)

| Slice | Spec date | Released | Days | feat | fix | fix per feat |
|---|---|---|---|---|---|---|
| communication skill, release hygiene | 10-03 | 6.16.0, 10-10 | 7 | 2 | 12 | 6.0 |
| post-release follow-ups | 10-10 | 6.16.1, 10-19 | 9 | 0 | 3 | - |
| portable SDD dossiers and follow-ups | 10-20 | 6.17.0, 11-06 | 17 | 14 | 117 | 8.4 |
| SDD turn liveness, worktree question | 10-19 | campaign FAIL 10-22; replaced | - | 1 | 10 | 10 |
| decision records | 10-21 | 6.17.0, 11-06 | 16 | 11 | 45 | 4.1 |
| stop guard and tracked-job | 10-23 | 6.17.0, 11-06 | 14 | 8 | 35 | 4.4 |
| parallel development | 10-27 | 6.18.0, 11-11 | 15 | 8 | 56 | 7.0 |
| cost reduction, docs site | 11-03, 11-05 | 6.16.2, 11-04 | 1 | 4 | 3 | 0.8 |
| sweep of open findings | 11-08 | 6.18.0, 11-11 | 3 | 0 | 40 | - |
| dispatch guard | 11-10 | 6.18.0, 11-11 | 1 | 2 | 1 | 0.5 |
| compaction re-read, compact controller | 11-11 | 6.19.0, 11-16 | 5 | 3 | 15 | 5.0 |
| state-suite split, test timing | 11-18 | local main | - | 0 | 4 | - (23 test) |
| usability, diff reporting | 11-19 | 6.20.0, 11-26 | 7 | 16 | 26 | 1.6 |
| minor sweeps (five plans, 11-20 to 11-25) | none | local main | - | 0 | 11 | - |

Slices that touch skill prose, a hook, or a small script (dispatch guard, cost reduction,
usability) ran 0.5 to 1.6 fixes per feat. Slices that added stateful shell (dossiers,
parallel development, decision records, stop guard) ran 4 to 8.

### Fix-on-fix chains (measured by `git blame` on each fix's deleted lines)

- 343 fix commits modify existing code lines under skills/, hooks/ or scripts/. 180 rewrite lines from a fix made within 1 day, 205 within 3 days, 220 within 7 days. Only 14 touch nothing but pre-October lines.
- Chain depth (fix on fix on fix, 3-day links): 129 fixes sit at depth 3 or more, 45 at depth 8 or more, maximum 18.
- Longest chain (it includes): the fetch stamp and pinned fetch in `sdd-state`, 2026-10-25 to 10-26: `66dd8e5f`, `dce2e77c`, `23f7f7cd`, `b144a6d5`, `fbe9ec49`, `904cd06b`, `29f9cce2`, `0023582a`, `7d96e048`, `ba1c93b1`, `f18bb8aa`, `99d2a7b5`. Each closes one more way a remote alias, `insteadOf` rule or concurrent fetch could move the endpoint between two reads.
- `amend` (publish a changed plan): feat `3677e8d6` on 11-04, then 25 fixes through 11-25 (`6112ea5f`, `269e1a99`, `c96fd1e2`, `304b2d5f`, `e36f8385`, `3aedc433`, `40ff9c3c`, `e8cda8f9`, `e7dbc484`, `49fdb202`, `2a648d3d`, `401d3d4f`, `5614dfb0`, `9b5d24a7`, `b7bc6a27`, `fd11457b`, `1933751c`, `76674f6d`, `82a39fc1`, `8a05f63e`, `7ec235c6`, `711de905`...), ending with `2d393d7b`, which deletes refresh seams no test drove.
- Legacy import: feat `11b05688` on 10-20, fixes `a4bc0078`, `4b7067ec`, `210ae5a9`, `c5428ee3`, `c304e1d6`, `a83f6d5b`, `6cd1de13`, `2ae3047b`, `2729a745`, then `72440f76`, which stops deleting the legacy workspace at all.
- `decisions-compile`: 11 feat commits, 28 fixes in two days (10-21 to 10-22), for example `--undo` in `79de650d` followed by `d6982569`, `777d3d31`, `52da6b73`, `5136b56f`, `fc094e43`.
- Most re-fixed single commits (fixes landing on their lines within 3 days): `9c7855ba` sync (7), `e8e7a49b` (7), `4b2e0486` wait and board (6), `4ac14ceb` checkout creation (6), `9dcb4def` stop guard (5), `f457a552` tracked-job (5), `11b05688` import (5).

### What the receipts say about where fixes come from (measured, 19 hyperpowers receipts from 11-05 on)

- 156 tasks, 350 findings addressed, 14 declined (4%), 266 minors deferred.
- Codex per-task gate, round 1, where the ledger format lets me read it: 52 approved, 42 blocking of 94.
- Stop-guard receipt: 9 tasks reached fix round 5 of 5 or beyond, and one ran to round 8. Parallel-development Task 4 (lines 165 to 195 of its ledger) is typical: reviewer finding, fix, Codex round 1 blocking, fix, Codex confirming round raises "one new high first raised in the backstop round", fix past the cap, and "the gate never reached approved on the final head".
- The 266 deferred minors then became their own plans: sweep-open-findings (11-09), sweep-deferred-minors (11-20), sweep-open-items (11-21), sweep-remaining-minors (11-22), claim-links-and-renames (11-23), deferred-claim-minors, amend-seam-minors, amend-rename-message-minors (11-24). Each ran the full train and several deferred minors of their own.

### Built, then reversed

| What | Built | Reversed | Why (source) |
|---|---|---|---|
| SDD turn-liveness skill text | 10-20, `09a9cf14` | campaign FAIL 10-22; release held | Failed pre-registered bar P on one treatment run; "goes back to design", which became the stop-guard hook (`2026-10-19-sdd-turn-liveness-eval-evidence.md`) |
| Import deletes the legacy workspace after verifying | 10-20, `11b05688` | 10-24, `72440f76` | A slower session could still be writing it; now set aside, not deleted |
| Re-read paragraph after compaction | 11-04, `6d4c8d7c`, `cb803f5e` | superseded 11-11 by the compact controller, `2d85534a` | Claude Code re-attaches only 20,000 characters; the paragraph depended on the loaded copy having it (decision 2026-11-03, superseded) |
| Session-start re-read notice | 11-12, `ffb81ef8`, `d00c689f` | 11-13, `96edc68e` (193 lines out) | Campaign: notice variant finished 5 of 10, compact controller 10 of 10. The field number that motivated it (60 of 77) measured sessions running stale plugin text, not non-compliance |
| Asking guard hook (refuse a widget with no context paragraph) | 11-19, `c4940f1d` (369 lines), fix `3f0a4860` | 11-20, `dea6f418` (391 lines out) | Refused sessions wrote the paragraph in a thinking block or dropped the widget; an audit found the context was already in the widget question text (usability evidence, Stage 1 attempt 2) |
| Show companion for diffs, browser-first viewer chain | 11-20, `00280409` plus `7965185d`, `5ca6b007`, `01d51c53`, `5e382ce3`, `2f9d504c` | 11-25, `612b8d49` (673 lines out), then `d72aa600` | Opened a browser window at finish; execution had moved the companion to the front of the chain against spec decision 5 after a sandbox probe. Now stat and paths only |
| "Records are mandatory and the compiler is the only writer" | 10-21 | superseded 11-25 | Decision record supersession |
| 320 state-suite checks | 10-20 to 11-10 | cut 11-19 (`af4a2b40` to `64827e1a`) | Cut list classed 216 duplicate, 102 detail, 2 obsolete, out of 920 |
| Shell idiom for `grep -q` on a variable | pipes to here-strings 10-06 (`056e92f7`, `839110bf`, `0c818c16`) | here-strings to process substitution and files 10-12/13 (`0190133a`, `c900ff37`, `4a9dc344`), fence `25f4ecec`; `7a1bfaf8` on 11-07 goes back to a pipe inside `sdd-state` | Host pipes held 512 bytes: pipes hit SIGPIPE, here-strings can deadlock. Three passes over about 14 test files each, then recurrences (`54e0de78`, `7070be5a`, `928fd0e2`) |
| Before this window | Sept | Sept | Brainstorming trigger levers (all four reverted, 6.15.0 notes) and one 6.13.0 routing edit reverted in 6.14.0 |

## 3. Most-fixed files and bug classes

Top 20 files by fix commits (fix / all commits touching):

| Fix | All | File |
|---|---|---|
| 170 | 206 | skills/subagent-driven-development/scripts/sdd-state |
| 170 | 201 | tests/sdd/test-sdd-state.sh |
| 68 | 105 | docs/site/advanced/sdd-internals.md |
| 66 | 103 | docs/site/skills/subagent-driven-development.md |
| 49 | 66 | skills/subagent-driven-development/scripts/sdd-common.sh |
| 47 | 85 | CHANGELOG.md |
| 45 | 70 | tests/sdd/test-sdd-contract.sh |
| 31 | 47 | skills/subagent-driven-development/SKILL.md |
| 28 | 42 | skills/finishing-a-development-branch/SKILL.md |
| 28 | 35 | skills/subagent-driven-development/scripts/sdd-dir |
| 28 | 35 | skills/finishing-a-development-branch/scripts/decisions-compile |
| 28 | 35 | tests/claude-code/test-decisions-compile.sh |
| 24 | 29 | tests/claude-code/test-sdd-dir-path.sh |
| 17 | 21 | hooks/lib/stop-guard.mjs |
| 16 | 25 | tests/sdd/test-sdd-common.sh |
| 15 | 30 | tests/sdd/test-tracked-job.sh |
| 15 | 19 | skills/subagent-driven-development/scripts/tracked-job |
| 15 | 20 | hooks/lib/stop-guard.test.mjs |
| 14 | 48 | docs/site/skills/using-hyperpowers.md |
| 13 | 40 | docs/site/advanced/triggering.md |

Root-cause classes. Counts come from a keyword pass over all 379 fix subjects (the subjects
state cause and effect); I checked the classes against a random sample of 40 with their
file lists (`git-fix-sample.txt`) and about 20 bodies. Treat the shares as plus or minus 5 points.

| Class | Fixes | Share | Examples |
|---|---|---|---|
| Concurrency, crash recovery, atomicity in the state machinery (a kill between two steps, a racing session, a retry) | 115 | 30% | `7cade894`, `dc74df76`, `f3ddd847`, `b546f186`, `49fdb202` |
| Hostile or odd input: symlinks a fetched branch carries, path containment, ids, URL rewriting | 76 | 20% | `8abe730a`, `a065d4ed`, `e3229855`, `29f9cce2`, `8ff30160` |
| Skill text out of step with a helper, or one paragraph out of step with another | 37 to 83 | 10 to 22% | `ad13d94c`, `84191a05`, `f81becb7`, `ec641330`, `8993e2c2` (83 fix commits edit a skill .md) |
| Sandbox, host and shell portability (EPERM read as dead pid, no `ps`, bash 3.2, reaped servers) | 17 | 4% | `1669b4a3`, `2f48be42`, `4574b52e`, `b69d58be`, `5e382ce3` |
| Test or fixture defect (a test that could not fail, timing on a loaded host) | 14, plus 23 `test` commits on 11-19/20 | 4% | `904cd06b`, `2038100f`, `dd961d14`, `ff2eeeef` |
| Output wording of a refusal or status line | 10 | 3% | `2729a745`, `ca8fef23`, `3016e707` |
| Other logic or spec gap, including the human partner changing the design | 110 | 29% | `612b8d49`, `2478fa27`, `52677ed6`, `fccb6854` |

Docs-site staleness is a rider, not a root cause: since the site landed on 11-05, 73 of 140 fix
commits also touch docs/site, and in 58 of those every site file changes by 2 lines or fewer
(the `source-digest:` line). 47 fix commits also edit CHANGELOG.md.

## 4. Process tooling: size and cost (measured)

| Subsystem | Script lines | Test lines | Commits | Fix | Fix share | First to last |
|---|---|---|---|---|---|---|
| SDD state branch (`sdd-state` 5,009, `sdd-common.sh` 1,149, `sdd-dir` 399) | 6,557 | 6,350 (was 5,381 in one file before the cut) | 289 | 215 | 74% | 10-06 to 11-25 |
| `decisions-compile` | 1,050 | 2,344 | 35 | 28 | 80% | 10-21 to 11-08 |
| Codex gate scripts (13 scripts) | 1,985 | 4,458 | 26 | 13 | 50% | whole window |
| Stop guard hook | 766 | 1,184 | 23 | 17 | 73% | 10-26 to 11-15 |
| `tracked-job` | 713 | 819 | 32 | 16 | 50% | 10-25 to 11-23 |
| session-start hook and compaction notice | 278 | 1,393 | 13 | 7 | 53% | whole window |
| Dispatch guard hook | 213 | 454 | 7 | 3 | 42% | 11-10 to 11-20 |
| docs-check (site digests) | 254 | 198 | 1 | 0 | 0% | 11-05; but 88 digest-only riders on other commits |
| SDD contract and layout tests (pins on skill text) | 0 | 869 | 72 | 46 | 63% | whole window |
| Small SDD helpers (review-package, task-brief, wait-exit, docs-allowlist) | 233 | 527 | 9 | 3 | 33% | |
| For comparison: brainstorm server | 1,580 | 3,794 | 19 | 10 | 52% | |
| For comparison: communication `show` | 280 | 473 | 13 | 9 | 69% | 11-20 to 11-28 |

Process tooling is about 12,000 lines of script and hook plus about 18,000 lines of test,
against 11,204 lines of skill markdown in total.

How the state branch is used in this repository (measured): `hyperpowers/state` has 196
commits: 132 "Task N complete", 43 snapshots, 19 finishes, 1 pre-flight, 1 initial. There
is no remote-tracking branch for it, and no commit subject records a sync merge, takeover,
merge-back or amend. The ledger for the usability run shows one session id throughout.

### Out of proportion (inference, with the evidence above)

1. **`sdd-state` and friends.** 57% of all fixes in eight weeks, chains 18 deep, a suite that reached 213 minutes. What it protects in observed use is an append-only ledger written by one session on one host. The fixes are almost all for cases the observed use does not reach: two hosts syncing through a remote, a hostile fetched tree, a process killed between two renames, a second session taking over. I could not see the other hosts (bergen, inca03) or other repositories' state branches, so cross-host use may exist there; in this repository it does not.
2. **`amend`, `merge-back`, `board`, `wait`, leases (parallel development).** 56 fixes during the slice, 40 more in the sweep, 11 more in the minor sweeps. BACKLOG says item 1 (parallel tasks) is still deferred; item 2 (parallel sessions on one plan) shipped, and no state-branch commit here shows it used.
3. **`decisions-compile`.** 1,050 lines and 28 fixes in two days to turn a spec's list into files, with `--undo`, supersession rewriting and staged-path ownership. The owner still hand-edits every record at finish (BACKLOG, "by a subagent"), which the fix effort did not prevent.
4. **docs-check digests.** No bugs of its own, but it adds a 1-line edit in two or three site pages to 88 unrelated commits and takes 108 s to run (measured today, load 12), plus 54 s for its own fixture test.
5. **Proportionate, by contrast:** the dispatch guard (213 lines, 3 fixes, measured to fix the Zed idle problem), `gate-wait` (110 lines), `wait-exit` (52 lines), the stop guard after its first two weeks.

## 5. Test suites (measured unless marked)

| Directory | Files | Lines | Notes |
|---|---|---|---|
| tests/sdd | 26 | 7,293 | 17 parallel state suites under `state/`, plus contract, layout, common, tracked-job, plan-stages |
| tests/claude-code | 14 | 5,597 | 7 offline suites; the rest spawn the real `claude` CLI |
| tests/codex-review-gate | 23 | 4,458 | gate scripts, contract, split-losslessness proof |
| tests/brainstorm-server | 16 | 3,792 | npm test; 6 checks fail inside the sandbox |
| tests/hooks | 6 | 1,986 | session-start, heredoc fence, stop guard, dispatch guard |
| tests/packaging | 4 | 1,289 | frontmatter, bundle |
| tests/opencode, kimi, pi, antigravity | 12 | 1,116 | per-harness loading |
| tests/communication | 6 | 705 | contract and `show` |
| tests/explicit-skill-requests | 14 | 658 | live only |
| tests/docs | 3 | 463 | site digests and template |
| shell-lint, writing-skills, systematic-debugging | 3 | 382 | |
| hooks/lib/*.test.mjs | 2 | 1,297 | node unit matrices |

Recorded durations:

- State suite before the split: 213.6 minutes measured, about 166 awake, over Claude Code's 2-hour background limit; 920 checks, 12,781 check-seconds (plan `2026-11-18-state-suite-trim-split.md`, cut list TSV: 336 keep-core, 264 keep-safety, 216 duplicate, 102 detail, 2 obsolete).
- After the cut and split: plan target 45 minutes; one plan cites 840 s of wall time for the parallel runner, another (11-21) budgets about 70 minutes under load, and one suite ran 3,775 s in the parallel runner against 291 s alone. One state suite alone is 2 to 15 minutes.
- `tests/run-offline.sh`: about 52 minutes (plan `2026-11-19-test-timing-and-suite-followups.md`), and it needs a shell outside the sandbox.
- Known load flakes on main: stop-guard bench limit, stale-lock takeover timing, tracked-job TERM case, brainstorm watchers in the sandbox.
- Timed today, sandboxed, host load about 12: 19 structural suites, all passing, 761 s run one after another (`git-timing.txt`). Slowest: plan-stages 151 s, sdd-contract 139 s, docs-check 108 s, gate-split-lossless 66 s, gate-contract 59 s, test-docs-check 54 s, frontmatter 43 s, package-skill 35 s, communication contract 26 s; the two node matrices 13 s together; shell-lint 3 s.

What the process requires now: per task, an implementer, a Claude task reviewer, and (standard
and high tiers) a three-lens Codex gate, all sharing a five-round cap; then a final review, a
final Codex gate, and the full suite at finish; spec and plan each pass a Codex document gate
(ceiling 4 rounds; the usability spec took 3 and its plan 4). There is no CI and no documented
quick check: docs/testing.md says "run the suites that cover what you changed".

Fastest credible pre-commit check (inference): shell-lint, the frontmatter and packaging
checks, the two contract suites (`test-sdd-contract.sh`, `test-gate-contract.sh`),
`test-sdd-layout.sh`, `test-communication-contract.sh`, the heredoc fence, and the two node
unit matrices. Those nine took 332 s one after another today and are independent, so run in
parallel they are bounded by the slowest, about 2.5 minutes on this loaded host. The gap to the
required finish check is that against about 52 minutes, and nearly all of the 52 is the state suites and tracked-job, which only
a change to `sdd-state`, `sdd-common.sh`, `sdd-dir` or `tracked-job` can break.

## 6. Open items and declared pain points

BACKLOG.md (open):
- Decision records say "by a subagent"; the owner strips it by hand at every finish (2026-11-19).
- b1 router sentinel read 3/20 against a control of 9/20 (record 13/20); attribution run due before the next release.
- Usability fix wave (`3203d902..9517c6ff`) changed skill text after the last live campaign; four scenarios owe a re-measure, 10 sessions each.
- Three settlement paths with no rule (discard with deferrals, no-spec branch, an after-action item that fails).
- Six test-coverage gaps from the usability plan; two `show` and finishing edge cases (a `difftool` probe hung over five minutes); nine cleanups in the evals repository.
- Parallel tasks under one controller and the question relay: still deferred.

Closed in BACKLOG: Zed idle indicator (fixed 6.17.0 to 6.18.1), stale-broker prompts (cause was sandboxed companion calls), Zed question dot (not a hyperpowers problem).

CHANGELOG.md, recurring themes in 6.16.0 to 6.19.0: sandbox misreads (a live process called dead, in three separate scripts: `stop-server.sh`, `broker-health`, companion calls); compaction losing SDD's task loop (three releases: 6.16.2 paragraph, notice, 6.19.0 controller, whose bar 3 still failed at 24% against 85%); ledger keyed by the wrong repository (6.16.0, 6.16.1); turns ending while work runs (6.17.0, 6.18.0, 6.18.1). 6.20.0 has no entry.

docs/hyperpowers/decisions/README.md: 123 current, 4 superseded (listed in section 2). By spec: parallel development 19, sweep 14, compaction 13, usability 12, decision records 12, dossiers 11, cost 10, stop guard 10, site 9, dispatch guard 8, diff reporting 5.

## Top recurring rework causes

1. **Shell code that tries to be crash-safe and race-safe, reviewed by an adversarial gate that always finds one more interleaving.** About half of all fixes. Evidence: the chains in section 2, the fetch-stamp run on 10-25/26, the amend run, receipts showing gates that never approve.
2. **Hardening against threats the single-user setting may not have** (a hostile state branch, symlinks planted in a fetched tree, `insteadOf` rewriting). About 20% of fixes.
3. **One fact stated in several places.** A helper's behaviour appears in the script, SKILL.md, a step file, the contract test, two site pages and the CHANGELOG, so one fix is six edits and the next fix corrects the one that was missed (`84191a05`, `a6a20a25`, `daf95599` on 11-05; `f81becb7`, `f1e6c993`, `46215848` on 11-15).
4. **Mechanisms built before the cheap measurement.** The asking guard, the re-read notice and the diff viewer were each built, tested, gated, then removed within 1 to 5 days when a live run or first real use contradicted them; in two of the three the deciding evidence (an audit of existing widget text; stale plugin text in the field) needed no new code.
5. **Host environment** (sandbox EPERM, 512-byte pipes, slow `/bin/sh`, load-sensitive timing): few commits but wide ones, and each cost a flip-flop across many test files.
6. **The minor tail.** 266 deferred minors became eight follow-up plans with full review trains.

## Where speed could be gained without losing correctness (inference)

1. **Freeze `sdd-state`'s scope and decide what it must survive.** Write down the supported situations (for example: one host, one session per plan, a process may be killed) and stop accepting gate findings outside them; give the gate that scope in its prompt. If cross-host sync and multi-session plans are not in real use, put them behind a flag or remove them. This is the single largest lever: it is 57% of the fixes.
2. **If the state machinery stays, move it out of bash.** The recurring bugs (two-step renames, read-then-act gaps, quoting, journal recovery) are ones a language with real file locking, transactions and exceptions (node is already a dependency of the hooks) removes as a class. The 166-minute suite was mostly git process starts.
3. **Tier the test requirement by files touched.** A path-to-suite map would let a prose-only or hook-only change finish on the fast set, and reserve the state suites for changes under `skills/subagent-driven-development/scripts/`. Add a `tests/run-quick.sh` and name it in docs/testing.md.
4. **Stop the Codex gate at "no new class of finding", not "no finding".** The receipts show round 2 and later mostly raising new edge cases in the same mechanism. A rule such as "a backstop-round finding in an already-fixed mechanism is logged as a minor unless it is reachable in the supported situations" would have removed most rounds past 3. Only 4% of findings are declined today, which suggests findings are accepted by default.
5. **Batch minors instead of planning them.** Fix deferred minors in one commit per subsystem with the task reviewer only, or drop those that are message wording. Eight plans of 260 to 950 lines for minors is paperwork exceeding the changes.
6. **Shrink plans.** 56,000 plan lines for about 15,000 lines of code. Plans carry full code and test text that the implementer then retypes and the plan gate reviews first (so each bug is reviewed twice, and plan amendments followed 25 times). For script work, a plan that states interfaces, invariants and test names would cut the largest paperwork item and the plan-gate rounds with it.
7. **Probe before building guards.** For a behaviour-shaping change, run the transcript audit or a 5-session smoke on a text-only variant before writing a hook with tests. The asking guard (760 lines in and out in a day) and the notice (campaign plus removal) are the cases.
8. **Make the site digest refresh a release step,** or have the docs check print a warning between releases. That removes a 1-line rider from about 40% of fix commits and the "digests stale until Task 15" concerns in the ledgers.
9. **Generate, do not restate.** Where SKILL.md, the step files and site pages restate helper output formats, point to `--help` text or one reference file, so a contract change is one edit.
10. **Add the CHANGELOG entry to the release checklist check** (6.20.0 went out without one); `tests/docs` could assert the newest heading equals the manifest version.

## Limits of this audit

- Slice assignment of fixes is by scope and date and is approximate; the blame-based chain numbers and the per-file counts are exact.
- Receipts exist only from 11-05; earlier runs' review rounds are not counted, and differing ledger line formats meant I could count Codex round-1 outcomes for 94 gate runs only.
- I did not run the offline set or the state suites. The few timings are from one sandboxed run on a loaded host.
- I could not see state-branch use on other hosts or in other repositories.
- History was rewritten twice; all dates are author dates.
